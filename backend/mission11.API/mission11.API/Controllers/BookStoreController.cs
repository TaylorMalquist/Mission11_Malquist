using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using mission11.API.Data;
using System.Linq;

namespace mission11.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BookStoreController : ControllerBase
    {
        private BookDbContext _bookContext;

        public BookStoreController(BookDbContext temp)
        {
            _bookContext = temp;
        }

        public IActionResult GetBooks(int pageSize = 10, int pageNum = 1, string sortBy = "none", string sortOrder = "asc")
        {
            var query = _bookContext.Books.AsQueryable();

            // Sorting must be applied before Skip/Take so pagination matches the sorted order.
            if (!string.IsNullOrWhiteSpace(sortBy) && sortBy.Equals("title", StringComparison.OrdinalIgnoreCase))
            {
                if (!string.IsNullOrWhiteSpace(sortOrder) && sortOrder.Equals("desc", StringComparison.OrdinalIgnoreCase))
                {
                    query = query.OrderByDescending(b => b.Title);
                }
                else
                {
                    query = query.OrderBy(b => b.Title);
                }
            }

            var something = query
                .Skip((pageNum - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            var totalNumBooks = _bookContext.Books.Count();

            var someObject = new
            {
                Books = something,
                totalBooks = totalNumBooks
            };

            return Ok(someObject);
        }
    }
}
