# Nacre

Nacre is a free storefront theme for **Wave**, the Swell storefront app with a visual editor and an AI agent. It is an editorial theme for fashion and jewelry brands that sell on photography and story, set like a printed magazine: serif headlines, a warm bone ground, square corners and hairline rules, with room around every photo. It suits a curated catalog, where one product can carry a page.

![Nacre on a desktop screen](assets/preview.png)

- Listing copy (the Swell Theme Store page): [`DESCRIPTION.md`](DESCRIPTION.md)
- The installable theme app: [`app/`](app)

## Using it

1. Install Nacre from the Swell Theme Store. It is free.
2. Customize it in the Wave editor: click any section or line of text to change it, set fonts, colors, spacing and Nacre's own settings in the Theme tab, or ask the AI agent for a change in plain words.
3. Publish when it's ready. Until then every change stays a draft.

Nacre reads the store's own Swell data (products and their photos, categories and their photos, content pages, the blog, menus and store details), so set those up in the Swell dashboard first. Shoppers check out on Swell's hosted checkout.

## What's inside

Nacre sets the store like a magazine, around large photos and the store's own stories. Its own sections:

- `cover_hero`: the home page opening: a full-bleed photo, or a video uploaded to the store, with the words over it and up to four more slides to swipe; nothing moves by itself. Without a photo, the first top category's photo
- `single_quote`: one large quote in the heading font's italic, with who said it and where
- `collection_feature`: one category given a band: a large photo, its name and description, a link and up to three of its products
- `large_product_grid`: products in two or three wide columns of large photos, or a row to swipe, with an optional editorial tile among them; on collection pages, the count and sort on a hairline bar, folded filters and pages
- `featured_product`: one product, bought where it stands: a large photo with up to three more, its name, price, options, add to cart and summary
- `lookbook`: one photo with numbered marks, beside the products in it numbered the same; each mark links to its product's entry
- `editorial_spread`: photos and words in alternating pairs with pull quotes, from the merchant's own pairs or from a content page's or blog post's body
- `press_row`: up to four press quotes side by side, each under its publication's logo or name
- `journal`: blog posts as a magazine page: the newest post with a photo as the lead, the next two beside it, and on a blog page every other post, a page at a time
- `service_row`: up to four service promises (delivery, returns, gift wrap) in one quiet row with line icons
- `stacked_gallery`: the product page: every photo full width, one above the other, with the details held beside them while they scroll
- `collection_cover`: a category's opening: its photo across the page with its trail, name and description over a shade, and its subcategories as links
- `article_body`: a blog post set like a magazine story: a large centered title, the date and author, a wide image, the text at a reading measure with a drop cap, and its tags

The product page's details column is made of blocks the merchant can reorder, hide and add to. Nacre's own blocks (`theme/blocks/`) are the name (with the trail and a reviews app's rating), purchase options, the quantity box, the service line and size guide (a content page that opens under the button), bundle items, and folds for the description and the product's attributes.

Its own templates are home, product, collection, search, blog, blog post, not found and password, plus a longer Product story template for signature pieces and Lookbook and Story page layouts; its own Header and Footer groups hold the announcement bar, a centered header and a footer that ends on the store's name set large, with an email sign-up. Its theme settings (`theme/config/settings_content.json`) cover: a sticky header; the product cards' second photo on hover, color dots and sale and sold-out labels (off by default); the quantity box; what happens after adding to the cart; Powered by Swell. Its colors, its fonts (Cormorant Garamond for headings, Jost for text) and style choices are in `theme/config/settings.json`.

Nacre sends no JavaScript of its own: the slides, lookbook marks, filters and folds are plain links, forms and disclosures.

## How it's built

Nacre is built on Swell's shared theme core, like every Wave theme. The core provides the sections every theme has (header, footer, cart, account, search, blog, policies and the rest) and Store text, and every theme must show a Header and a Footer group on every page; Nacre adds its own sections, templates, settings and design over it. `app/` is the assembled theme, built from the core and the files here; change Nacre's own files and rebuild it, never edit `app/` by hand. [`AGENTS.md`](AGENTS.md) has the build commands and how releases work.

How a section is written, the repository layout and how a theme is assembled are the same for every theme on the core: see the README of [Tide](https://github.com/swellstores/wave-tide-theme), Swell's first free theme.

## License

Nacre is open source under the MIT license (`LICENSE`).
