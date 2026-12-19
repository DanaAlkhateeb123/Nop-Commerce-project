using Nop.Web.Framework.Models;

namespace Nop.Web.Models.Catalog;

public record NookShopModel : BaseNopModel
{
    public IList<ProductOverviewModel> Products { get; set; } = new List<ProductOverviewModel>();
    public IList<NookShopCategory> Categories { get; set; } = new List<NookShopCategory>();
    public int? CategoryId { get; set; }
    public int Sort { get; set; }
    public int Page { get; set; }
    public int TotalPages { get; set; }
}

public class NookShopCategory
{
    public int Id { get; set; }
    public string Name { get; set; }
}