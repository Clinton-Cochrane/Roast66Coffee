using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoffeeShopApi.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CoffeeShopApi.Tests.Integration;

public class OnlineOrderingPauseApiTests : IClassFixture<WebAppFactory>
{
    private readonly WebAppFactory _factory;

    public OnlineOrderingPauseApiTests(WebAppFactory factory)
    {
        _factory = factory;
    }

    [Theory]
    [InlineData("false")]
    [InlineData(null)]
    public async Task PostOrder_WhenOnlineOrderingIsNotEnabled_ReturnsServiceUnavailableAndSavesNothing(
        string? acceptOnlineOrders)
    {
        var app = WithAcceptOnlineOrders(acceptOnlineOrders);
        var ordersBefore = await CountOrdersAsync(app);

        var response = await app.CreateClient().PostOrderAsync(CreateRequest());

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(
            "Online ordering is coming soon.",
            body.GetProperty("message").GetString());
        Assert.Equal(ordersBefore, await CountOrdersAsync(app));
    }

    [Fact]
    public async Task PostOrder_WhenOnlineOrderingIsEnabled_CreatesTheOrder()
    {
        var app = WithAcceptOnlineOrders("true");

        var response = await app.CreateClient().PostOrderAsync(CreateRequest());

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    private WebApplicationFactory<Program> WithAcceptOnlineOrders(string? value) =>
        _factory.WithWebHostBuilder(builder =>
            builder.ConfigureAppConfiguration((_, configuration) =>
                configuration.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["Ordering:AcceptOnlineOrders"] = value
                })));

    private static async Task<int> CountOrdersAsync(WebApplicationFactory<Program> app)
    {
        await using var scope = app.Services.CreateAsyncScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        return await context.Orders.CountAsync();
    }

    private static object CreateRequest() => new
    {
        customerName = "Paused ordering customer",
        customerPhone = "5551234567",
        orderItems = new[] { new { menuItemId = 1, quantity = 1 } }
    };
}
