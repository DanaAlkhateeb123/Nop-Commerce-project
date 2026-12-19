using Microsoft.AspNetCore.Mvc;

namespace Nop.Web.Controllers;

public class NookShopController : BasePublicController
{
    [HttpGet("/shop")]
    public IActionResult Index() => Redirect(Url.Content("~/") + "#shop-by-category");
}