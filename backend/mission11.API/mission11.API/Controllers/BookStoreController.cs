using Microsoft.AspNetCore.Mvc;
using mission11.API.Data;
using System.Linq;
using Microsoft.EntityFrameworkCore;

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

        [HttpGet]
        public IActionResult GetBooks(
            int pageSize = 10,
            int pageNum = 1,
            string sortBy = "none",
            string sortOrder = "asc",
            string category = "all")
        {
            var query = _bookContext.Books.AsQueryable();

            if (!string.IsNullOrWhiteSpace(category) && !category.Equals("all", StringComparison.OrdinalIgnoreCase))
            {
                query = query.Where(b => b.Category == category);
            }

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

            var totalNumBooks = query.Count();

            var someObject = new
            {
                Books = something,
                totalBooks = totalNumBooks
            };

            return Ok(someObject);
        }

        [HttpGet("categories")]
        public IActionResult GetCategories()
        {
            var categories = _bookContext.Books
                .Select(b => b.Category)
                .Distinct()
                .OrderBy(c => c)
                .ToList();

            return Ok(categories);
        }

        // Admin helpers and CRUD
        [HttpGet("all")]
        public IActionResult GetAllBooks()
        {
            var all = _bookContext.Books.ToList();
            return Ok(all);
        }

        [HttpGet("{id}")]
        public IActionResult GetBook(int id)
        {
            var book = _bookContext.Books.Find(id);
            if (book == null) return NotFound();
            return Ok(book);
        }

        [HttpPost]
        public IActionResult CreateBook([FromBody] Book book)
        {
            if (book == null) return BadRequest();
            // Ensure EF generates the key
            book.BookID = 0;
            if (!ModelState.IsValid) return ValidationProblem(ModelState);
            _bookContext.Books.Add(book);
            _bookContext.SaveChanges();
            return CreatedAtAction(nameof(GetBook), new { id = book.BookID }, book);
        }

        [HttpPut("{id}")]
        public IActionResult UpdateBook(int id, [FromBody] Book updated)
        {
            if (updated == null || id != updated.BookID) return BadRequest();
            if (!ModelState.IsValid) return ValidationProblem(ModelState);

            var existing = _bookContext.Books.AsNoTracking().FirstOrDefault(b => b.BookID == id);
            if (existing == null) return NotFound();

            _bookContext.Books.Update(updated);
            _bookContext.SaveChanges();
            return NoContent();
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteBook(int id)
        {
            var existing = _bookContext.Books.Find(id);
            if (existing == null) return NotFound();
            _bookContext.Books.Remove(existing);
            _bookContext.SaveChanges();
            return NoContent();
        }
    }
}
