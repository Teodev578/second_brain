"""Spider Scrapy ciblant le site pédagogique books.toscrape.com."""

from __future__ import annotations

try:
    import scrapy
except ModuleNotFoundError:  # Permet l'import du module pour vérification syntaxique sans Scrapy
    scrapy = None  # type: ignore[assignment]

from books_pipeline.items import BookItem

if scrapy is not None:

    class BooksSpider(scrapy.Spider):
        name = "books"
        allowed_domains = ["books.toscrape.com"]
        start_urls = ["https://books.toscrape.com/"]

        def __init__(self, max_pages: int = 2, *args, **kwargs) -> None:
            super().__init__(*args, **kwargs)
            self.max_pages = int(max_pages)
            self.pages_crawled = 0

        def parse(self, response):
            self.pages_crawled += 1
            for card in response.css("article.product_pod"):
                relative_url = card.css("h3 a::attr(href)").get()
                rating_classes = card.css("p.star-rating::attr(class)").get("")
                availability_parts = card.css("p.instock.availability::text").getall()

                yield BookItem(
                    title=card.css("h3 a::attr(title)").get(""),
                    price=card.css("p.price_color::text").get(""),
                    rating=rating_classes.replace("star-rating", "").strip(),
                    availability=" ".join(availability_parts),
                    source_url=response.urljoin(relative_url or ""),
                )

            if self.pages_crawled < self.max_pages:
                next_page = response.css("li.next a::attr(href)").get()
                if next_page:
                    yield response.follow(next_page, callback=self.parse)
