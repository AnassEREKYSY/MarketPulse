using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using MarketPulse.Application;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;

namespace MarketPulse.Infrastructure;

/// <summary>
/// Memory first, then JSON files on disk (survive restarts and redeploys, so the daily quota is not spent again).
/// Stale-while-revalidate: an expired copy (up to <see cref="MaxStale"/> old) is answered at once and refreshed
/// in the background, so a known search never waits on the provider. Identical requests in flight share one
/// provider call. When the provider fails (quota, outage), an expired copy is served rather than an error.
/// </summary>
public sealed class TieredCache(IMemoryCache memory, string? directory, TimeProvider clock, ILogger<TieredCache> log) : ICache
{
    static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };
    /// <summary>How long after expiry a copy may still be answered instantly while a fresh one is fetched.</summary>
    internal static readonly TimeSpan MaxStale = TimeSpan.FromDays(3);
    /// <summary>After a failed background refresh, keep serving the old copy this long before trying again.</summary>
    static readonly TimeSpan RetryAfterFailure = TimeSpan.FromMinutes(10);
    readonly ConcurrentDictionary<string, Lazy<Task<object>>> _inFlight = new();

    sealed record Entry<T>(DateTimeOffset Expires, T Value);

    public async Task<T> GetOrCreateAsync<T>(string key, TimeSpan ttl, Func<CancellationToken, Task<T>> factory, CancellationToken ct)
    {
        var now = clock.GetUtcNow();
        var file = directory is null ? null : Path.Combine(directory, Hash(key) + ".json");

        if (memory.TryGetValue(key, out Entry<T>? hit) && hit is not null)
        {
            if (hit.Expires <= now) Revalidate(key, ttl, factory, file, hit);
            return hit.Value;
        }

        var disk = await ReadAsync<T>(file, ct);
        if (disk is not null && disk.Expires + MaxStale > now)
        {
            Remember(key, disk);
            if (disk.Expires <= now) Revalidate(key, ttl, factory, file, disk);
            return disk.Value;
        }

        try { return await FetchAsync(key, ttl, factory, file, ct); }
        catch (MarketException e) when (disk is not null && e.Status is 429 or 503 or 504)
        {
            log.LogInformation("Serving stale cache for {Key} ({Reason})", key, e.Message);
            Remember(key, disk with { Expires = clock.GetUtcNow() + RetryAfterFailure });
            return disk.Value;
        }
    }

    async Task<T> FetchAsync<T>(string key, TimeSpan ttl, Func<CancellationToken, Task<T>> factory, string? file, CancellationToken ct)
    {
        var lazy = _inFlight.GetOrAdd(key, k =>
        {
            Lazy<Task<object>>? self = null;
            self = new Lazy<Task<object>>(async () =>
            {
                try
                {
                    var value = await factory(CancellationToken.None);
                    var entry = new Entry<T>(clock.GetUtcNow() + ttl, value);
                    Remember(key, entry);
                    await WriteAsync(file, entry);
                    return (object)value!;
                }
                finally { _inFlight.TryRemove(new KeyValuePair<string, Lazy<Task<object>>>(k, self!)); }
            });
            return self;
        });
        return (T)await lazy.Value.WaitAsync(ct);
    }

    /// <summary>Refreshes an expired entry without making the caller wait. Failures keep the old copy for a while.</summary>
    void Revalidate<T>(string key, TimeSpan ttl, Func<CancellationToken, Task<T>> factory, string? file, Entry<T> stale)
    {
        if (_inFlight.ContainsKey(key)) return;
        // Push the stale copy's expiry a little so concurrent readers don't all start a refresh.
        Remember(key, stale with { Expires = clock.GetUtcNow() + TimeSpan.FromSeconds(30) }, keepFor: stale.Expires + MaxStale);
        _ = Task.Run(async () =>
        {
            try { await FetchAsync(key, ttl, factory, file, CancellationToken.None); }
            catch (Exception e)
            {
                log.LogInformation("Background refresh failed for {Key}: {Reason}", key, e.Message);
                Remember(key, stale with { Expires = clock.GetUtcNow() + RetryAfterFailure }, keepFor: stale.Expires + MaxStale);
            }
        });
    }

    void Remember<T>(string key, Entry<T> entry, DateTimeOffset? keepFor = null)
    {
        var until = keepFor ?? entry.Expires + MaxStale;
        if (until <= clock.GetUtcNow()) until = clock.GetUtcNow() + RetryAfterFailure;
        memory.Set(key, entry, until);
    }

    async Task<Entry<T>?> ReadAsync<T>(string? file, CancellationToken ct)
    {
        if (file is null || !File.Exists(file)) return null;
        try
        {
            await using var s = File.OpenRead(file);
            return await JsonSerializer.DeserializeAsync<Entry<T>>(s, Json, ct);
        }
        catch (Exception e) when (e is IOException or JsonException or UnauthorizedAccessException)
        {
            log.LogDebug(e, "Ignoring unreadable cache file {File}", file);
            return null;
        }
    }

    async Task WriteAsync<T>(string? file, Entry<T> entry)
    {
        if (file is null) return;
        try
        {
            Directory.CreateDirectory(directory!);
            var tmp = file + "." + Guid.NewGuid().ToString("N")[..8] + ".tmp";
            await File.WriteAllTextAsync(tmp, JsonSerializer.Serialize(entry, Json));
            File.Move(tmp, file, overwrite: true);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        {
            log.LogWarning(e, "Could not write cache file {File}", file);
        }
    }

    /// <summary>Removes files expired for more than a week (stale copies are still useful for a while).</summary>
    public void Prune()
    {
        if (directory is null || !Directory.Exists(directory)) return;
        foreach (var f in Directory.EnumerateFiles(directory, "*.json"))
            if (File.GetLastWriteTimeUtc(f) < clock.GetUtcNow().UtcDateTime.AddDays(-8)) try { File.Delete(f); } catch (IOException) { }
    }

    static string Hash(string key) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(key)))[..32].ToLowerInvariant();
}
