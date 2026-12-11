namespace CoffeeShopApi.Services;

/// <summary>
/// Controls whether the public site may place orders. Off unless configured,
/// so a new deployment never takes orders nobody is watching for.
/// </summary>
public sealed class OrderingOptions
{
    public const string SectionName = "Ordering";

    public bool AcceptOnlineOrders { get; set; }
}
