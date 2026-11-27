#!/usr/bin/env python3
"""Write the public HTML pages for Auto Asset Market."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

NAV = [
    ("index.html", "Home", "home"),
    ("inventory.html", "Inventory", "inventory"),
    ("how-it-works.html", "How It Works", "how"),
    ("shipping.html", "Shipping", "shipping"),
    ("about.html", "About", "about"),
    ("financing.html", "Financing", "financing"),
    ("reviews.html", "Reviews", "reviews"),
    ("faq.html", "FAQ", "faq"),
    ("contact.html", "Contact", "contact"),
]


def chrome(active):
    parts = []
    for href, label, key in NAV:
        cls = ' class="active"' if key == active else ""
        parts.append(f'          <a href="{href}"{cls}>{label}</a>')
    links = "\n".join(parts)
    return f"""
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <header class="site-header">
      <div class="container-wide nav">
        <a class="logo" href="index.html" aria-label="Auto Asset Market home">
          <img src="images/logo-aam.png" alt="Auto Asset Market logo" width="64" height="64" />
        </a>
        <nav class="nav-links" aria-label="Primary">
{links}
        </nav>
        <div class="nav-actions">
          <a class="btn-nav btn-nav-saved" href="saved.html">Saved <span class="saved-count" data-saved-count>0</span></a>
          <a class="btn-nav" href="financing.html">Apply for Financing</a>
        </div>
        <button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false">
          <span class="nav-toggle-bars" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="nav-toggle-label">Menu</span>
        </button>
      </div>
    </header>
"""


FOOTER = """
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <a class="logo" href="index.html"><img src="images/logo-aam.png" alt="Auto Asset Market" width="64" height="64" /></a>
          <p>Auto Asset Market — repossessed vehicles, bank-recovered cars, and lender-owned inventory from verified sellers.</p>
          <div class="footer-cta-row">
            <a class="footer-cta-primary" href="inventory.html">Browse Vehicles</a>
            <a class="footer-cta-ghost" href="mailto:sales@autoassetmarket.com">sales@autoassetmarket.com</a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Explore</h4>
          <a href="inventory.html">Inventory</a>
          <a href="how-it-works.html">How It Works</a>
          <a href="shipping.html">Shipping</a>
          <a href="about.html">About Us</a>
          <a href="financing.html">Financing</a>
          <a href="reviews.html">Reviews</a>
          <a href="faq.html">FAQ</a>
        </div>
        <div class="footer-col">
          <h4>Buyers</h4>
          <a href="inventory.html">Search Vehicles</a>
          <a href="saved.html">Saved Vehicles</a>
          <a href="contact.html">Request Info</a>
          <a href="faq.html">Title &amp; Transport</a>
          <a href="financing.html">Apply for Financing</a>
          <a href="shipping.html">Delivery &amp; Tracking</a>
        </div>
        <div class="footer-col">
          <h4>Company</h4>
          <a href="contact.html">Contact</a>
          <a href="how-it-works.html">Our Process</a>
          <a href="mailto:sales@autoassetmarket.com">sales@autoassetmarket.com</a>
          <a href="privacy.html">Privacy Policy</a>
          <a href="legal.html">Terms &amp; Legal</a>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>&copy; 2026 Auto Asset Market. All rights reserved.</span>
        <span class="footer-legal-links"><a href="privacy.html">Privacy</a> · <a href="legal.html">Legal</a></span>
      </div>
    </footer>
"""


def page(filename, title, description, active, body, page_key):
    html = f"""<!DOCTYPE html>
<html lang="en-US">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{title}</title>
    <meta name="description" content="{description}" />
    <meta name="theme-color" content="#000000" />
    <link rel="icon" href="images/favicon.png" type="image/png" />
    <link rel="stylesheet" href="css/site.css" />
  </head>
  <body data-page="{page_key}">
{chrome(active)}
    <main id="main-content">
{body}
    </main>
{FOOTER}
    <script src="js/config.js"></script>
    <script src="js/store.js?v=1"></script>
    <script defer src="js/site.js?v=3"></script>
  </body>
</html>
"""
    (ROOT / filename).write_text(html)
    print("wrote", filename)


page(
    "index.html",
    "Buy Repossessed Cars Nationwide | Auto Asset Market",
    "Shop repossessed cars, trucks, and SUVs. Auto Asset Market offers transparent pricing, photos, specs, and buyer support.",
    "home",
    """
      <section class="hero">
        <div class="hero-bg" aria-hidden="true"></div>
        <div class="hero-content">
          <p class="hero-brand">Auto Asset Market</p>
          <h1>Bank-recovered cars, ready to buy</h1>
          <p class="hero-lead">Verified repossessed inventory with clear photos, mileage, and asking prices.</p>
          <form class="hero-search" action="inventory.html" method="get" role="search">
            <label class="hp" for="hero-q">Search vehicles</label>
            <input id="hero-q" type="search" name="q" placeholder="Search make, model or keyword" aria-label="Search vehicles" />
            <button class="btn btn-primary" type="submit">Search</button>
          </form>
          <a class="hero-inventory-link" href="inventory.html">View full inventory →</a>
        </div>
      </section>
      <section class="home-trust" aria-label="Marketplace highlights">
        <div class="container home-trust-grid">
          <div class="home-trust-item"><strong data-inventory-count>50+</strong><span>Available repossessed vehicles</span></div>
          <div class="home-trust-item"><strong>Repo Focused</strong><span>Bank and lender recovered inventory only</span></div>
          <div class="home-trust-item"><strong>Clean Title</strong><span>Many units listed with clear title status disclosed</span></div>
          <div class="home-trust-item"><strong>1 Day</strong><span>Typical inquiry response time</span></div>
        </div>
      </section>
      <section class="section" id="what-we-list">
        <div class="container">
          <div class="section-header">
            <div>
              <p class="eyebrow">What We List</p>
              <h2>Built for repossession inventory — not ordinary used cars</h2>
              <p>Auto Asset Market specializes in vehicles recovered through banks, auto loan repossession, and lender remarketing. Every category below keeps that distinction clear for serious buyers.</p>
            </div>
            <a class="btn btn-outline-dark" href="about.html">About Our Platform</a>
          </div>
          <div class="home-category-grid">
            <a class="home-category" href="inventory.html?q=SUV"><img src="https://images.pexels.com/photos/9615358/pexels-photo-9615358.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=900" alt="Blue SUV representing repossessed SUV inventory" /><div><h3>Repossessed SUVs</h3><p>Family and utility SUVs from bank and lender recovery channels.</p></div></a>
            <a class="home-category" href="inventory.html?q=Truck"><img src="https://images.pexels.com/photos/25851807/pexels-photo-25851807.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=900" alt="Pickup truck representing repossessed truck inventory" /><div><h3>Repossessed Trucks</h3><p>Work-ready trucks listed with photos, mileage, and availability status.</p></div></a>
            <a class="home-category" href="inventory.html?q=Sedan"><img src="https://images.pexels.com/photos/6128308/pexels-photo-6128308.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=900" alt="Sedan representing bank-repossessed passenger cars" /><div><h3>Bank-Repossessed Cars</h3><p>Passenger cars recovered after loan default and offered by verified sellers.</p></div></a>
            <a class="home-category" href="inventory.html?q=Clean+Title"><img src="https://images.pexels.com/photos/16378489/pexels-photo-16378489.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=900" alt="Repo vehicle representing clean title inventory" /><div><h3>Clean Title Inventory</h3><p>Repossessed vehicles listed with clean title status for clearer buying decisions.</p></div></a>
          </div>
        </div>
      </section>
      <section class="section section-dark" id="featured">
        <div class="container">
          <div class="section-header">
            <div>
              <p class="eyebrow">Featured Vehicles</p>
              <h2>Spotlight Repo Opportunities</h2>
              <p>Hand-selected repossessed and lender-recovered units with strong value versus comparable retail pricing.</p>
            </div>
            <a class="btn btn-outline" href="inventory.html">See All Inventory</a>
          </div>
          <div id="featured-spotlight" class="featured-spotlight"></div>
          <div id="featured-grid" class="vehicle-grid"></div>
        </div>
      </section>
      <section class="section section-muted" id="recent">
        <div class="container">
          <div class="section-header">
            <div>
              <p class="eyebrow">Fresh Inventory</p>
              <h2>Recently Added Repossessions</h2>
              <p>Newly listed bank-recovered cars, trucks, and SUVs from lenders and recovery partners — refreshed as units become available.</p>
            </div>
            <a class="btn btn-outline-dark" href="inventory.html">Browse All</a>
          </div>
          <div id="recent-grid" class="vehicle-grid"></div>
        </div>
      </section>
      <section class="section">
        <div class="container home-why-grid">
          <div>
            <p class="eyebrow">Why Buyers Choose Us</p>
            <h2>A clearer way to shop repossessed automobiles</h2>
            <p>Buying a repossessed vehicle should feel organized and professional. We present lender-recovered inventory with the details buyers need first — photographs, mileage, trim, availability, and asking price — then connect you with a specialist for next steps.</p>
            <ul class="checklist">
              <li>Inventory focused on repossession and lender recovery categories</li>
              <li>Transparent listing details before you submit an inquiry</li>
              <li>Support for title questions, transport quotes, and financing applications</li>
            </ul>
            <div class="btn-row">
              <a class="btn btn-dark" href="inventory.html">Browse Available Vehicles</a>
              <a class="btn btn-outline-dark" href="how-it-works.html">See the Buying Process</a>
            </div>
          </div>
          <div class="home-why-visual"><img src="https://images.pexels.com/photos/7144234/pexels-photo-7144234.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=1400" alt="Buyers receiving car keys after purchasing a vehicle" /></div>
        </div>
      </section>
      <section class="section section-muted">
        <div class="container">
          <div class="section-header center" style="flex-direction:column;align-items:center">
            <p class="eyebrow">Simple Process</p>
            <h2>How Buying a Repo Vehicle Works</h2>
            <p class="section-intro">From search to delivery — a clear path for bank-recovered and lender-owned inventory.</p>
          </div>
          <div class="steps">
            <article class="step-card"><div class="step-num">1</div><h3>Browse Inventory</h3><p>Filter repossessed cars, trucks, and SUVs by make, price, body type, and availability across current listings.</p></article>
            <article class="step-card"><div class="step-num">2</div><h3>Review Details</h3><p>Open each listing for gallery photos, mileage, specifications, stock number, and current availability status.</p></article>
            <article class="step-card"><div class="step-num">3</div><h3>Inquire or Apply</h3><p>Submit a vehicle inquiry or financing application so a specialist can confirm status and outline next steps.</p></article>
            <article class="step-card"><div class="step-num">4</div><h3>Complete Purchase</h3><p>Finalize paperwork with the seller or lender process, then arrange pickup or insured transport.</p></article>
          </div>
          <p class="center" style="margin-top:1.4rem"><a class="btn btn-dark" href="how-it-works.html">Full Buying Guide</a></p>
        </div>
      </section>
      <section class="home-finance-band">
        <div class="container home-finance-inner">
          <div>
            <p class="eyebrow">Financing Support</p>
            <h2>Apply for Financing on Repossessed Vehicles</h2>
            <p>Share your employment details, monthly income, and preferred down payment to start a financing review.</p>
            <p class="home-finance-note">Financing, interest rates, and down payment requirements depend on lender approval and are not guaranteed by submitting an application.</p>
            <a class="btn btn-primary" href="financing.html">Apply for Financing</a>
          </div>
          <ul class="home-finance-points">
            <li>Full name, email, and phone</li>
            <li>Employment status and monthly income</li>
            <li>Preferred down payment amount</li>
            <li>Optional stock number for a specific vehicle</li>
          </ul>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="center">
            <p class="eyebrow">Buyer Support</p>
            <h2>Frequently Asked Questions</h2>
            <p class="section-intro">Quick answers about repossession inventory, financing, titles, and transport.</p>
          </div>
          <div class="faq-list">
            <details class="faq-item" open><summary>Are these vehicles legally repossessed?</summary><p>Yes. Listings focus on repossessed cars, bank-recovered automobiles, and lender-recovered vehicles offered by verified sellers. Title status is disclosed during the inquiry process.</p></details>
            <details class="faq-item"><summary>Can I finance a repossessed vehicle?</summary><p>Yes. Use our <a href="financing.html">financing application</a> to submit your preferred down payment. Financing, interest rates, and final down payment requirements depend on lender approval.</p></details>
            <details class="faq-item"><summary>Do you ship purchased vehicles?</summary><p>Yes. After a purchase agreement is in place, we can help coordinate enclosed or open transport. Nationwide delivery typically takes 1–3 days after dispatch with tracking in transit. See <a href="shipping.html">Shipping</a> for details.</p></details>
            <details class="faq-item"><summary>How accurate are the photos and mileage?</summary><p>Listings can include up to seven gallery photos (and a video when uploaded), plus odometer readings at intake. We recommend a pre-purchase inspection when available before finalizing a purchase.</p></details>
          </div>
          <p class="center" style="margin-top:1.4rem"><a class="btn btn-outline-dark" href="faq.html">View All FAQs</a></p>
        </div>
      </section>
      <section class="section section-muted" id="contact">
        <div class="container contact-grid">
          <div>
            <p class="eyebrow">Contact</p>
            <h2>Talk to a Repo Specialist</h2>
            <p>Questions about a repossessed listing, title transfer, financing paperwork, or transport? Reach our team during business hours.</p>
            <div class="info-card"><h3>Email</h3><p><a href="mailto:sales@autoassetmarket.com">sales@autoassetmarket.com</a></p></div>
            <div class="info-card"><h3>Hours</h3><p>Mon–Fri 8:00 AM – 6:00 PM CT<br />Sat 9:00 AM – 2:00 PM CT</p></div>
            <div class="info-card"><h3>Need financing?</h3><p>Apply online. Final terms depend on lender approval.</p><a class="btn btn-dark btn-sm" href="financing.html">Apply for Financing</a></div>
          </div>
          <form class="panel inquiry-form" data-form="inquiry" method="post" action="inquiry-submitted.html" novalidate>
            <p class="eyebrow">Inquiry Form</p>
            <h3>Request Vehicle Information</h3>
            <p>Tell us what you need — availability, pricing, title help, or transport.</p>
            <input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-label="Company website" />
            <div class="form-row">
              <label>Full name *<input name="name" required autocomplete="name" placeholder="Jane Doe" /></label>
              <label>Phone *<input name="phone" type="tel" required autocomplete="tel" placeholder="(555) 000-0000" /></label>
            </div>
            <label>Email *<input name="email" type="email" required autocomplete="email" placeholder="you@email.com" /></label>
            <div class="form-row">
              <label>Inquiry type *
                <select name="inquiryType" required>
                  <option value="">Select a topic</option>
                  <option value="availability">Vehicle availability</option>
                  <option value="pricing">Pricing &amp; offer</option>
                  <option value="title">Title &amp; paperwork</option>
                  <option value="financing">Financing help</option>
                  <option value="transport">Transport / delivery</option>
                  <option value="general">General question</option>
                </select>
              </label>
              <label>Stock / listing ID (optional)<input name="stock" placeholder="e.g. NR-1001" /></label>
            </div>
            <label>Message *<textarea name="message" required rows="4" placeholder="Tell us which vehicle you want and how we can help."></textarea></label>
            <label class="check"><input type="checkbox" name="consent" required /> I agree to be contacted about this inquiry. *</label>
            <button class="btn btn-dark btn-block" type="submit" data-label="Submit Inquiry"><span class="btn-label">Submit Inquiry</span></button>
            <p class="form-note">We typically respond within one business day.</p>
            <p class="form-error" hidden></p>
          </form>
        </div>
      </section>
""",
    "home",
)

page(
    "inventory.html",
    "Repossessed Vehicle Inventory | Auto Asset Market",
    "Filter repossessed cars, trucks, and SUVs by make, price, body type, fuel, and availability.",
    "inventory",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / Inventory</p><h1>Nationwide repo inventory</h1><p>Bank-recovered cars, trucks, and SUVs with photos, mileage, and asking prices.</p></div></section>
      <section class="section">
        <div class="container-wide inventory-layout">
          <aside class="filters" id="filters">
            <div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:1.1rem">Filters</h2><button class="text-btn" id="reset-filters" type="button">Reset</button></div>
            <h3>Brands</h3><div class="check-list" id="filter-brands"></div>
            <h3>Body Type</h3><div class="check-list" id="filter-types"></div>
            <h3>Transmission</h3>
            <select id="filter-transmission"><option value="">All</option><option>Automatic</option><option>Manual</option></select>
            <h3>Fuel Type</h3>
            <select id="filter-fuel"><option value="">All</option><option>Gasoline</option><option>Electric</option><option>Hybrid</option><option>Diesel</option></select>
            <h3>Price Range (USD)</h3>
            <div class="price-inputs"><input id="min-price" type="number" min="0" placeholder="Min" /><input id="max-price" type="number" min="0" placeholder="Max" /></div>
            <h3>Condition</h3>
            <select id="filter-condition"><option value="">All</option><option>Repo</option></select>
            <h3>Availability</h3>
            <div id="filter-availability">
              <label><input type="checkbox" name="availability" value="available" /> Available</label>
              <label><input type="checkbox" name="availability" value="pending" /> Pending Sale</label>
              <label><input type="checkbox" name="availability" value="sold" /> Sold</label>
            </div>
          </aside>
          <div>
            <div class="toolbar">
              <button class="btn btn-outline-dark btn-sm filter-toggle" id="filter-toggle" type="button">Show Filters</button>
              <input id="inventory-search" type="search" placeholder="Search make, model, title, or keyword" aria-label="Search inventory" />
              <select id="sort-select" aria-label="Sort inventory">
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="year-desc">Year: Newest</option>
                <option value="mileage">Mileage: Lowest</option>
              </select>
            </div>
            <p class="results-count" id="results-count">Loading inventory…</p>
            <div id="inventory-grid" class="vehicle-grid"></div>
          </div>
        </div>
      </section>
""",
    "inventory",
)

page(
    "vehicle.html",
    "Vehicle Details | Auto Asset Market",
    "Photos, mileage, VIN, title status, and an inquiry form for a repossessed vehicle.",
    "inventory",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / <a href="inventory.html">Inventory</a> / <span id="detail-crumb">Vehicle</span></p></div></section>
      <section class="section"><div class="container-wide" id="vehicle-details"><p>Loading vehicle…</p></div></section>
""",
    "vehicle",
)

page(
    "about.html",
    "About Auto Asset Market | Repossessed Vehicle Marketplace",
    "Auto Asset Market lists bank-seized, repossessed, and lender-recovered vehicles with clear photos, specs, and buyer support.",
    "about",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / About</p><p class="eyebrow">Who We Are</p><h1>A marketplace built for repossessed &amp; bank-recovered vehicles</h1><p>Auto Asset Market works with individuals, bank representatives, and financial institutions to present lender-owned inventory with clear photos, specifications, and pricing — then connect buyers with the right contacts for availability, title, financing, and delivery.</p><div class="btn-row"><a class="btn btn-primary" href="inventory.html">Browse Inventory</a><a class="btn btn-outline" href="how-it-works.html">How Buying Works</a></div></div></section>
      <section class="section"><div class="container prose">
        <p class="eyebrow">Bank-Seized Cars | Repo Cars | Salvage Vehicles</p>
        <h2>A partner platform for recovery inventory</h2>
        <p>Auto Asset Market is not a standalone dealership. We work directly with individuals, bank representatives, lenders, and other financial institutions to list bank-seized cars, repossessed (repo) vehicles, and lender-recovered automobiles. This is not a general used-car lot. Our catalog is organized around loan recovery, lender remarketing, and related title histories so buyers can shop with the right expectations from the start.</p>
        <p>We present each unit with the details that matter before you inquire: current photographs, year/make/model/trim, mileage, drivetrain, fuel type, availability status, and asking price. When you are ready, we help connect you with the listing contact — whether that is a private seller, bank representative, or financial institution — to confirm availability and what paperwork, financing, or transport steps come next.</p>
        <p>Whether you are shopping for a daily driver under a tight budget, a work truck, or a family SUV, our goal is the same — give you a professional, transparent path to evaluate recovery inventory sourced through our partner network, without the confusion of mixed retail listings.</p>
        <ul class="checklist">
          <li>Works with individuals, bank reps, and financial institutions</li>
          <li>Inventory focused on repossession and lender recovery</li>
          <li>Nationwide listings with photos, specs, and clear asking prices</li>
          <li>Buyer support for title questions, financing, and shipping</li>
        </ul>
      </div></section>
      <section class="section section-muted"><div class="container">
        <p class="eyebrow">Why Auto Asset Market</p>
        <h2>Built for buyers who want clarity before they commit</h2>
        <p>Recovery inventory moves differently than ordinary retail used cars. We designed the site around that reality — so you can compare units, understand categories, and take the next step with confidence.</p>
        <div class="feature-grid">
          <article class="step-card"><h3>Recovery-Focused Catalog</h3><p>Listings are organized around bank-seized, repossessed, and lender-owned vehicles — not diluted with unrelated retail inventory.</p></article>
          <article class="step-card"><h3>Transparent Presentation</h3><p>Every listing emphasizes photos, mileage, trim, availability, and asking price so you can shortlist vehicles first.</p></article>
          <article class="step-card"><h3>Specialist Follow-Through</h3><p>After you inquire, a specialist can confirm status, discuss title and condition details, and outline next steps.</p></article>
          <article class="step-card"><h3>End-to-End Buyer Path</h3><p>From browsing to financing applications and shipping guidance, the marketplace connects the steps buyers actually need.</p></article>
        </div>
      </div></section>
      <section class="section"><div class="container prose">
        <p class="eyebrow">Buyer Guide</p>
        <h2>What bank-seized, repo, and salvage cars mean</h2>
        <p>These labels are often mixed together. Understanding each one helps you evaluate price, title status, and risk before you submit an inquiry.</p>
        <h3>Bank-Seized Cars</h3>
        <p>Bank-seized cars are vehicles a bank or finance company took back after the borrower stopped paying the auto loan or lease. The lender now owns the car and wants to sell it to recover money owed. These units are often everyday sedans, SUVs, and trucks — frequently priced under $10,000 — and listed with clear asking prices so budget-conscious buyers can compare options.</p>
        <h3>Repo Cars</h3>
        <p>“Repo” is short for repossession. A repo car is the same idea as a bank-seized vehicle: the lender reclaimed it after loan default, then prepares it for resale. Repo inventory can include cars, trucks, and SUVs from auto loan recoveries and lender-owned fleets. Buyers shop repos for competitive pricing compared with typical retail used-car lots — always reviewing mileage, condition photos, and title status before buying.</p>
        <h3>Salvage Cars</h3>
        <p>Salvage cars are vehicles that carried a salvage title at some point — usually after an insurer declared them a total loss from damage, flood, theft recovery, or another major event. A rebuilt salvage vehicle may be road-legal again after repair and inspection, but the title history stays on record. Salvage pricing can look attractive; buyers should confirm rebuild status, inspection paperwork, and insurance eligibility before purchasing.</p>
        <p>How they connect: bank-seized and repo cars are mainly about who owned the car last (a lender after loan default). Salvage is mainly about title history and prior damage status. Some recovery inventory can involve more than one of these factors — that is why we present photos, specs, and inquiry support so you can ask the right questions before you buy.</p>
        <h2>How buyers shop recovery vehicles</h2>
        <div class="define-grid">
          <article class="step-card"><h3>Lender-Recovered Vehicles</h3><p>Lender-owned automobiles made available after recovery and seller verification — presented with photos, specs, and asking price.</p></article>
          <article class="step-card"><h3>Repossessed SUVs</h3><p>Family and utility SUVs recovered through repossession programs and listed with mileage, trim, and availability.</p></article>
          <article class="step-card"><h3>Repossessed Trucks</h3><p>Work-ready and personal-use trucks from bank and lender recovery inventory, with specifications for drivetrain needs.</p></article>
          <article class="step-card"><h3>Nationwide Shipping</h3><p>After purchase terms are set, we can help coordinate transport quotes. Typical delivery is about 1–3 days depending on distance.</p></article>
        </div>
        <h2>Make recovery inventory understandable and actionable</h2>
        <p>Our purpose is to help customers discover bank-seized cars, repo vehicles, and related recovery inventory listed through individuals, bank representatives, and financial institutions — with plain explanations of what those terms mean and a clear route to inquire, finance, and arrange delivery.</p>
        <p>Auto Asset Market is a listing and buyer-support platform. Final sale terms, title transfer, and financing approval depend on the applicable seller, lender, or institution. Always confirm current availability, title status, and inspection options before completing a purchase.</p>
        <div class="btn-row"><a class="btn btn-dark" href="inventory.html">Browse Available Vehicles</a><a class="btn btn-outline-dark" href="contact.html">Talk to a Specialist</a></div>
      </div></section>
""",
    "about",
)

page(
    "how-it-works.html",
    "How Buying a Repo Vehicle Works | Auto Asset Market",
    "Six steps from browsing repossessed inventory to verification, purchase, and delivery.",
    "how",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / How It Works</p><h1>How buying a repo vehicle works</h1><p>From search to delivery — a clear path for bank-recovered and lender-owned inventory.</p></div></section>
      <section class="section"><div class="container">
        <p class="eyebrow">At a Glance</p>
        <h2>Purchasing Timeline</h2>
        <p>A horizontal overview of the full journey from discovery to delivery.</p>
        <div class="horizontal-steps">
          <div><strong>01</strong>Browse</div><div><strong>02</strong>Select</div><div><strong>03</strong>Inquire</div>
          <div><strong>04</strong>Verify</div><div><strong>05</strong>Purchase</div><div><strong>06</strong>Deliver</div>
        </div>
      </div></section>
      <section class="section section-muted"><div class="container">
        <p class="eyebrow">Step by Step</p>
        <h2>Six Steps to Your Next Vehicle</h2>
        <p>Each stage is designed to keep pricing, availability, and paperwork clear before you commit.</p>
        <div class="two-col">
          <article class="step-card"><div class="step-num">1</div><h3>Browse Available Vehicles</h3><p>Start on our inventory page and filter by make, body type, price range, fuel type, and transmission. Compare cars, trucks, and SUVs from lender recoveries across the country, then save the units that fit your budget. Fresh listings are added regularly.</p><a href="inventory.html">Open inventory →</a></article>
          <article class="step-card"><div class="step-num">2</div><h3>Select Your Vehicle</h3><p>Open the detail page for your shortlist. Review the photo gallery, mileage, VIN, drivetrain, trim, color, and current availability status. Use the listed specs to compare similar models and decide which unit deserves a formal inquiry.</p></article>
          <article class="step-card"><div class="step-num">3</div><h3>Submit an Inquiry</h3><p>Use the inquiry form on the vehicle page or contact our sales team with the stock number. Include preferred contact details, financing interest if any, and whether you need local pickup or shipping. A specialist confirms the unit is still available.</p><a href="contact.html">Contact our team →</a></article>
          <article class="step-card"><div class="step-num">4</div><h3>Verify Vehicle Information</h3><p>Before funds move, we walk through title status, condition notes, inspection findings when available, and any timing considerations for transfer. Ask about known history and what a third-party inspection would look like for your location.</p></article>
          <article class="step-card"><div class="step-num">5</div><h3>Complete the Purchase</h3><p>Finalize the purchase agreement, payment method, and required documents with guidance from buyer support. Listed prices are vehicle asking prices; taxes, registration, and transport are calculated separately. If you use a bank or credit union, we can share documentation most lenders need.</p></article>
          <article class="step-card"><div class="step-num">6</div><h3>Vehicle Collection or Delivery</h3><p>Choose local collection when the unit is nearby, or schedule insured open or enclosed transport. Delivery timing depends on payment clearance, title readiness, and distance. Our team stays available until the vehicle is in your hands.</p></article>
        </div>
      </div></section>
      <section class="section"><div class="container prose">
        <p class="eyebrow">Support</p>
        <h2>Frequently Asked Questions</h2>
        <div class="faq-list">
          <details class="faq-item"><summary>How long does the full buying process usually take?</summary><p>Most purchases move from inquiry to payment readiness within a few business days. Final delivery timing depends on title readiness, payment clearance, and whether you choose local pickup or nationwide shipping.</p></details>
          <details class="faq-item"><summary>Do I need to visit in person before buying?</summary><p>Not always. Many remote buyers complete the process using listing photos, disclosed specs, and optional third-party inspections. Local buyers can often arrange an in-person review when the unit location allows.</p></details>
          <details class="faq-item"><summary>What happens after I submit an inquiry?</summary><p>A specialist confirms current availability, shares title and condition details, and outlines purchase requirements, deposit options where applicable, and expected timelines.</p></details>
          <details class="faq-item"><summary>Can you help with financing documents?</summary><p>We do not underwrite loans directly, but we provide the vehicle documentation most banks and credit unions need to evaluate financing.</p></details>
          <details class="faq-item"><summary>Is nationwide delivery available?</summary><p>Yes. After purchase terms are set, we can help coordinate open or enclosed transport quotes based on distance and vehicle type.</p></details>
          <details class="faq-item"><summary>What if the vehicle I want is no longer available?</summary><p>Repo inventory moves quickly. If a unit sells before your inquiry is confirmed, our team can recommend similar listings that match your criteria.</p></details>
        </div>
        <p><a class="btn btn-dark" href="inventory.html">Browse Vehicles</a> <a class="btn btn-outline-dark" href="faq.html">View Full FAQ</a></p>
      </div></section>
""",
    "how",
)

page(
    "shipping.html",
    "Nationwide Repo Vehicle Shipping | Auto Asset Market",
    "Open or enclosed transport for repossessed vehicles, typically 1–3 days after dispatch, with tracking.",
    "shipping",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / Shipping</p><p class="eyebrow">Built for Repo Inventory</p><h1>Shipping designed for repossessed automobiles</h1><p>Units may be located across different markets, so shipping is coordinated after purchase confirmation rather than treated like a local dealership lot pickup.</p></div></section>
      <section class="section"><div class="container">
        <p>Your specialist confirms the vehicle is ready for transport, shares open or enclosed carrier options when available, and schedules pickup from the recovery or seller location to your delivery address.</p>
        <div class="stat-row">
          <article><strong>1–3 day window</strong><p>Typical transit time after the vehicle is dispatched. Timing may vary by route and carrier schedule.</p></article>
          <article><strong>Nationwide coverage</strong><p>Transport quotes are arranged for buyers purchasing repossessed inventory from across the country.</p></article>
          <article><strong>Tracking provided</strong><p>Once shipping begins, you receive tracking details so you can follow progress during transit.</p></article>
          <article><strong>Insured carriers</strong><p>We coordinate with transport partners experienced moving cars, trucks, and SUVs.</p></article>
        </div>
        <h2>From purchase to delivery</h2>
        <div class="steps">
          <article class="step-card"><div class="step-num">1</div><h3>Confirm the Vehicle</h3><p>Complete purchase paperwork and payment requirements so transport can be scheduled.</p></article>
          <article class="step-card"><div class="step-num">2</div><h3>Choose Transport</h3><p>Review open or enclosed shipping options based on the vehicle type, route, and your preferences.</p></article>
          <article class="step-card"><div class="step-num">3</div><h3>Dispatch &amp; Track</h3><p>When the vehicle enters transit, a tracking reference is provided so you can monitor progress.</p></article>
          <article class="step-card"><div class="step-num">4</div><h3>Receive Delivery</h3><p>Inspect the vehicle on arrival, confirm delivery details with the carrier, and complete handover.</p></article>
        </div>
      </div></section>
      <section class="section section-muted"><div class="container prose">
        <h2>Why shipping may take 1–3 days</h2>
        <p>Because inventory is nationwide, transit time depends on where the repossessed vehicle is released and where you need it delivered. Most shipments move within a 1–3 day window after dispatch, though exact timing can vary with distance, carrier availability, weather, and pickup readiness.</p>
        <div class="define-grid">
          <article class="step-card"><h3>Day 1</h3><p>Vehicle is scheduled or picked up and shipping tracking details are issued.</p></article>
          <article class="step-card"><h3>Day 1–3</h3><p>Carrier is in transit. Use your tracking information to follow delivery progress.</p></article>
          <article class="step-card"><h3>Arrival</h3><p>Vehicle is delivered to your address or agreed drop-off point for final inspection.</p></article>
          <article class="step-card"><h3>What you receive</h3><p>After dispatch, tracking typically includes carrier status updates and an estimated arrival window: Dispatched, In Transit, Out for Delivery, Delivered.</p></article>
        </div>
        <h2>Open and enclosed shipping</h2>
        <h3>Open Transport</h3><p>A common, cost-effective option for many cars, trucks, and SUVs. Vehicles travel on an open carrier along the scheduled route.</p>
        <h3>Enclosed Transport</h3><p>Added protection for premium or specialty recovered vehicles when available.</p>
        <h3>Local Pickup</h3><p>If you prefer not to ship, ask about collecting the vehicle directly when the listing and seller process allow local handover.</p>
        <div class="btn-row"><a class="btn btn-dark" href="contact.html">Contact Shipping Support</a><a class="btn btn-outline-dark" href="inventory.html">Browse Inventory</a></div>
      </div></section>
""",
    "shipping",
)

page(
    "financing.html",
    "Apply for Financing | Auto Asset Market",
    "Submit employment, income, and preferred down payment to start a financing review for a repossessed vehicle.",
    "financing",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / Financing</p><h1>Apply for financing</h1><p>Lender approval required. Financing availability, interest rates, monthly payments, and down payment requirements depend on lender approval and may differ from the preferred amount you enter below.</p></div></section>
      <section class="section"><div class="container" style="max-width:760px">
        <form class="panel" id="financing-form" data-form="financing" method="post" action="financing-submitted.html" novalidate>
          <h2>Financing Request</h2>
          <p>Complete all required fields. Final approval is determined by the lender. Your application is reviewed for lender referral. No credit decision is made on this website alone.</p>
          <input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-label="Company website" />
          <label>Full name *<input name="fullName" required autocomplete="name" /></label>
          <div class="form-row">
            <label>Email *<input type="email" name="email" required autocomplete="email" /></label>
            <label>Phone number *<input type="tel" name="phone" required autocomplete="tel" /></label>
          </div>
          <label>Employment status *
            <select name="employmentStatus" required>
              <option value="">Select status</option>
              <option value="employed">Employed</option>
              <option value="self-employed">Self-employed</option>
              <option value="retired">Retired</option>
              <option value="student">Student</option>
              <option value="unemployed">Unemployed</option>
              <option value="other">Other</option>
            </select>
          </label>
          <div class="form-row">
            <label>Monthly income (USD) *<input name="monthlyIncome" inputmode="decimal" required placeholder="4500" /></label>
            <label>Preferred down payment (USD) *<input name="downPayment" inputmode="decimal" required placeholder="1000" /></label>
          </div>
          <p class="form-note">Enter the down payment you prefer. Final amount is set by the lender.</p>
          <label>Stock / listing ID (optional)<input name="stock" placeholder="NR-1001" /></label>
          <label>Additional notes (optional)<textarea name="notes" rows="4"></textarea></label>
          <label class="check"><input type="checkbox" name="consent" required /> I understand that financing, interest rates, and down payment requirements depend on lender approval, and that this application does not guarantee financing terms. *</label>
          <button class="btn btn-dark btn-block" type="submit" data-label="Submit Application"><span class="btn-label">Submit Financing Application</span></button>
          <p class="form-error" hidden></p>
        </form>
      </div></section>
""",
    "financing",
)

page(
    "reviews.html",
    "Buyer Reviews | Auto Asset Market",
    "Buyer experiences with repossessed vehicle listings, inquiries, financing support, and purchase coordination.",
    "reviews",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / Reviews</p><h1>Buyer reviews</h1><p>Reviews reflect buyer experiences with listings, inquiries, financing support, and purchase coordination.</p></div></section>
      <section class="section"><div class="container reviews-layout">
        <aside class="panel">
          <p class="eyebrow">Overall rating</p>
          <div class="score">4.8</div>
          <div class="stars" aria-label="4.8 out of 5">★★★★★</div>
          <p>5,120 reviews</p>
          <div id="review-histogram"></div>
        </aside>
        <div>
          <div class="toolbar">
            <p id="review-showing" class="results-count" style="margin:0">Loading reviews…</p>
            <label style="min-width:200px">Sort reviews
              <select id="review-sort">
                <option value="relevant">Most relevant</option>
                <option value="newest">Newest</option>
                <option value="highest">Highest rating</option>
                <option value="lowest">Lowest rating</option>
              </select>
            </label>
          </div>
          <div id="review-list"></div>
          <form class="panel" id="review-form" novalidate>
            <p class="eyebrow">Share Feedback</p>
            <h2>Write a review</h2>
            <p>Rate your experience and help other buyers.</p>
            <label>Your name *<input name="name" required /></label>
            <div>Rating *
              <div class="star-input" role="group" aria-label="Star rating">
                <button type="button" data-star="1" aria-label="1 star">★</button>
                <button type="button" data-star="2" aria-label="2 stars">★</button>
                <button type="button" data-star="3" aria-label="3 stars">★</button>
                <button type="button" data-star="4" aria-label="4 stars">★</button>
                <button type="button" data-star="5" aria-label="5 stars">★</button>
              </div>
              <input class="hp" name="rating" required />
            </div>
            <label>Review title *<input name="title" required /></label>
            <label>Email (optional)<input type="email" name="email" /></label>
            <label>Stock / listing ID (optional)<input name="stock" /></label>
            <label>Your review *<textarea name="message" required maxlength="1200" rows="5"></textarea></label>
            <p class="form-note" id="review-count">0 / 1200</p>
            <label class="check"><input type="checkbox" name="consent" required /> I confirm this review is based on my own experience and may be shown publicly. *</label>
            <button class="btn btn-dark" type="submit">Post review</button>
            <p class="form-error" hidden></p>
            <p id="review-success" hidden><strong>Review posted.</strong> Thank you — your feedback is now visible above on this browser.</p>
          </form>
        </div>
      </div></section>
""",
    "reviews",
)

page(
    "faq.html",
    "Repo Buying FAQ | Auto Asset Market",
    "Answers about repossessed vehicles, inquiries, titles, financing, inspections, and nationwide shipping.",
    "faq",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / FAQ</p><h1>Frequently asked questions</h1><p>Repo basics, buying steps, titles, financing, and delivery.</p></div></section>
      <section class="section"><div class="container prose">
        <div class="faq-group"><p class="eyebrow">Getting Oriented</p><h2>Repo Basics</h2>
          <div class="faq-list">
            <details class="faq-item" open><summary>What is a repossessed vehicle?</summary><p>A repossessed (repo) vehicle is one recovered by a lender after a loan default. Those units are then remarketed through authorized channels — often at competitive prices compared with traditional retail listings. On this site you will see repossessed cars, bank-recovered automobiles, and lender-owned inventory offered by verified sellers.</p></details>
            <details class="faq-item"><summary>Are these vehicles legally repossessed?</summary><p>Listings focus on vehicles originating from lender recovery or authorized remarketing channels. Title status, ownership path, and any pending paperwork are disclosed during the inquiry process so you can proceed with full information before funds move.</p></details>
            <details class="faq-item"><summary>What types of vehicles do you list?</summary><p>Inventory commonly includes cars, trucks, and SUVs across everyday and premium brands. Availability changes as units are recovered, listed, and sold. Use filters on the inventory page for make, body type, price, fuel, and transmission.</p></details>
            <details class="faq-item"><summary>How accurate are the photos and mileage?</summary><p>Each listing can show up to seven gallery photos, plus a video when one has been uploaded. Photography and odometer readings are captured around intake or listing time. Condition can vary, and history may be incomplete. When possible, arrange a third-party inspection before you finalize a purchase.</p></details>
          </div>
        </div>
        <div class="faq-group"><p class="eyebrow">From Search to Keys</p><h2>Buying Process</h2>
          <div class="faq-list">
            <details class="faq-item"><summary>How do I start buying a vehicle?</summary><p>Browse nationwide inventory, open a detail page, and review the gallery, mileage, VIN, drivetrain, and availability. Then submit a vehicle availability inquiry with your name, email, phone, and address. A specialist confirms the vehicle is still available and outlines purchase requirements. See <a href="how-it-works.html">How It Works</a> and <a href="shipping.html">Shipping</a>.</p></details>
            <details class="faq-item"><summary>What information do I need to submit an inquiry?</summary><p>On a vehicle detail page, the form asks for full name, email, phone, address, and a short message. On the Contact page you can also choose topics such as title, financing, transport, or inspection, and pick a preferred contact method.</p></details>
            <details class="faq-item"><summary>How do I reserve a vehicle?</summary><p>Submit an availability inquiry from the vehicle page or the Contact form with the stock number. If the unit is available, a specialist will outline deposit or hold options where they apply. An inquiry does not itself reserve the vehicle.</p></details>
            <details class="faq-item"><summary>What happens after I submit an inquiry?</summary><p>Our team reviews your request at sales@autoassetmarket.com, confirms current availability, shares known title and condition details, and explains next steps. Most inquiries receive a response within one business day.</p></details>
            <details class="faq-item"><summary>Do I need to visit in person?</summary><p>Not always. Many remote buyers complete the process using listing photos, disclosed specs, and optional independent inspections.</p></details>
            <details class="faq-item"><summary>Can I get a pre-purchase inspection?</summary><p>Yes when logistics allow. Buyers may arrange a qualified third-party inspector at the vehicle’s location. Findings are for your decision-making and do not automatically change the asking price unless negotiated in writing.</p></details>
            <details class="faq-item"><summary>What if the vehicle sells before I finish?</summary><p>If a unit is no longer available, we can recommend similar listings that match your budget, body type, and location preferences.</p></details>
            <details class="faq-item"><summary>Do prices include taxes and fees?</summary><p>Listed prices are vehicle asking prices only. Sales tax, registration, title fees, and transport are calculated separately.</p></details>
            <details class="faq-item"><summary>What payment methods are accepted?</summary><p>Cleared funds methods such as wire transfer or cashier’s check are commonly used. Exact instructions are confirmed in writing before closing. Verify payment details with a known contact from our team.</p></details>
          </div>
        </div>
        <div class="faq-group"><p class="eyebrow">Ownership Transfer</p><h2>Titles &amp; Paperwork</h2>
          <div class="faq-list">
            <details class="faq-item"><summary>Are titles clear?</summary><p>Title type varies by unit and state. Some vehicles transfer with a clear title ready at closing; others may involve pending lender steps. During inquiry we disclose the current title status and estimated timing.</p></details>
            <details class="faq-item"><summary>Who handles title transfer?</summary><p>Seller and buyer complete the ownership transfer according to the disclosed title path and applicable state rules. You remain responsible for registering the vehicle and paying taxes and fees in your jurisdiction unless otherwise agreed in writing.</p></details>
            <details class="faq-item"><summary>What documents will I need?</summary><p>Typical packages include a purchase agreement or bill of sale, title assignment or state transfer forms, odometer disclosure where applicable, and payment confirmation.</p></details>
            <details class="faq-item"><summary>Are vehicles sold as-is?</summary><p>Most repossessed units are sold as-is, where-is, with all faults, unless a written warranty is expressly attached to your agreement.</p></details>
          </div>
        </div>
        <div class="faq-group"><p class="eyebrow">Funding Your Purchase</p><h2>Financing</h2>
          <div class="faq-list">
            <details class="faq-item"><summary>Is financing available?</summary><p>You can <a href="financing.html">apply for financing</a> online. Approval, rates, term, and final down payment depend on the lender and are not guaranteed by this site.</p></details>
            <details class="faq-item"><summary>Do you underwrite loans yourselves?</summary><p>We facilitate the application and provide vehicle documentation lenders commonly need. Loans are evaluated by third-party lenders.</p></details>
            <details class="faq-item"><summary>Can I use my own bank or credit union?</summary><p>Often yes. Share the stock number so we can supply the VIN, mileage, asking price, and other details your lender requests.</p></details>
            <details class="faq-item"><summary>What if financing is not approved?</summary><p>You may pay with cleared funds, adjust your down payment and reapply where allowed, or look at other inventory.</p></details>
          </div>
        </div>
        <div class="faq-group"><p class="eyebrow">Getting the Vehicle Home</p><h2>Delivery &amp; Shipping</h2>
          <div class="faq-list">
            <details class="faq-item"><summary>Do you ship purchased vehicles?</summary><p>Yes. After purchase terms are in place, we can help coordinate open or enclosed transport. Nationwide delivery typically takes 1–3 days after dispatch, with tracking in transit. See <a href="shipping.html">Shipping</a>.</p></details>
            <details class="faq-item"><summary>Can remote buyers purchase and take delivery?</summary><p>Yes. Remote purchases are common. We assist with paperwork coordination and transport quotes.</p></details>
            <details class="faq-item"><summary>How fast can I take delivery?</summary><p>Local pickups are typically fastest once funds and documents are complete. Nationwide shipping usually falls in a 1–3 day window after dispatch.</p></details>
            <details class="faq-item"><summary>Who pays for shipping?</summary><p>Transport is usually the buyer’s responsibility unless otherwise agreed in writing.</p></details>
            <details class="faq-item"><summary>When does risk of loss transfer?</summary><p>Generally, risk of loss passes when the vehicle is released to you or your carrier. Inspect the unit on receipt and note transport damage with the carrier.</p></details>
          </div>
        </div>
        <div class="faq-group"><h2>Support &amp; Next Steps</h2>
          <div class="faq-list">
            <details class="faq-item"><summary>Who do I contact?</summary><p>Email <a href="mailto:sales@autoassetmarket.com">sales@autoassetmarket.com</a> or use the <a href="contact.html">Contact</a> form. Include the stock number and whether you need help with title, financing, inspection, or transport.</p></details>
            <details class="faq-item"><summary>What are your business hours?</summary><p>Monday–Friday 8:00 AM – 6:00 PM CT, Saturday 9:00 AM – 2:00 PM CT. Sunday closed.</p></details>
          </div>
          <p><a class="btn btn-dark" href="contact.html">Contact Us</a> <a class="btn btn-outline-dark" href="inventory.html">Browse Vehicles</a></p>
        </div>
      </div></section>
""",
    "faq",
)

page(
    "contact.html",
    "Contact a Repo Specialist | Auto Asset Market",
    "Ask about availability, pricing, title paperwork, financing, or transport. We typically respond within one business day.",
    "contact",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / Contact</p><h1>Talk to a repo specialist</h1><p>Questions about a listing, title transfer, financing paperwork, or transport? Reach the team during business hours.</p></div></section>
      <section class="section"><div class="container contact-grid">
        <div>
          <div class="info-card"><h3>Sales Desk</h3><p><a href="mailto:sales@autoassetmarket.com">sales@autoassetmarket.com</a></p></div>
          <div class="info-card"><h3>Business Hours</h3><p>Monday – Friday: 8:00 AM – 6:00 PM CT<br />Saturday: 9:00 AM – 2:00 PM CT<br />Sunday: Closed</p></div>
          <div class="info-card"><h3>What to include</h3><p>Preferred contact method and whether you need title, financing, or transport assistance. Stock / listing ID is optional.</p></div>
          <a class="btn btn-outline-dark" href="inventory.html">Open Inventory</a>
        </div>
        <form class="panel" data-form="inquiry" method="post" action="inquiry-submitted.html" novalidate>
          <p class="eyebrow">Buyer Request</p>
          <h2>Submit Your Inquiry</h2>
          <p>Complete the form below. We typically respond within one business day.</p>
          <input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-label="Company website" />
          <div class="form-row">
            <label>Full name *<input name="name" required autocomplete="name" /></label>
            <label>Phone *<input name="phone" type="tel" required /></label>
          </div>
          <label>Email *<input name="email" type="email" required /></label>
          <label>Inquiry type *
            <select name="inquiryType" required>
              <option value="">Select a topic</option>
              <option value="availability">Vehicle availability</option>
              <option value="pricing">Pricing &amp; offer</option>
              <option value="title">Title &amp; paperwork</option>
              <option value="financing">Financing help</option>
              <option value="transport">Transport / delivery</option>
              <option value="inspection">Inspection request</option>
              <option value="general">General question</option>
            </select>
          </label>
          <label>Stock / listing ID (optional)<input name="stock" /></label>
          <label>Preferred contact *
            <select name="contactPref" required>
              <option value="">Select preference</option>
              <option value="phone">Phone call</option>
              <option value="email">Email</option>
              <option value="text">Text message</option>
              <option value="either">Either phone or email</option>
            </select>
          </label>
          <label>Best time to reach you
            <select name="bestTime">
              <option value="anytime">Anytime</option>
              <option value="morning">Morning (8 AM – 12 PM)</option>
              <option value="afternoon">Afternoon (12 PM – 4 PM)</option>
              <option value="evening">Evening (4 PM – 6 PM)</option>
            </select>
          </label>
          <label>How can we help? *<textarea name="message" required rows="5"></textarea></label>
          <label class="check"><input type="checkbox" name="consent" required /> I agree to be contacted about this inquiry and understand responses are typically provided within one business day. *</label>
          <button class="btn btn-dark btn-block" type="submit" data-label="Submit Inquiry"><span class="btn-label">Submit Inquiry</span></button>
          <p class="form-note">Your information is used only to respond to this request.</p>
          <p class="form-error" hidden></p>
        </form>
      </div></section>
""",
    "contact",
)

page(
    "saved.html",
    "Saved Vehicles | Auto Asset Market",
    "Review vehicles you saved and send one inquiry for several stock numbers.",
    "",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / Saved</p><p class="eyebrow">Your List</p><h1>Saved inventory</h1><p>Select the cars you want, then send one inquiry for every stock number.</p></div></section>
      <section class="section"><div class="container saved-layout">
        <div>
          <div class="btn-row" style="margin-bottom:0.8rem">
            <button class="btn btn-outline-dark btn-sm" id="select-all" type="button">Select all</button>
            <button class="btn btn-outline-dark btn-sm" id="clear-selection" type="button">Clear selection</button>
          </div>
          <div id="saved-list"></div>
        </div>
        <form class="panel" id="saved-form" data-form="inquiry" method="post" action="inquiry-submitted.html" novalidate>
          <p class="eyebrow">Multi-Vehicle Request</p>
          <h2>Inquire on selected vehicles</h2>
          <p id="selected-count">0 vehicles selected</p>
          <input type="hidden" name="stock" />
          <input type="hidden" name="inquiryType" value="multi-vehicle availability" />
          <input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-label="Company website" />
          <label>Full name *<input name="name" required /></label>
          <label>Phone *<input name="phone" type="tel" required /></label>
          <label>Email *<input name="email" type="email" required /></label>
          <label>Preferred contact *
            <select name="contactPref" required>
              <option value="">Select preference</option>
              <option value="phone">Phone call</option>
              <option value="email">Email</option>
              <option value="text">Text message</option>
              <option value="either">Either phone or email</option>
            </select>
          </label>
          <label>Message *<textarea name="message" required rows="5">I'm interested in purchasing more than one vehicle. Please confirm availability and next steps for the selected stock numbers.</textarea></label>
          <label class="check"><input type="checkbox" name="consent" required /> I agree to be contacted about this multi-vehicle inquiry. *</label>
          <button class="btn btn-dark btn-block" type="submit" data-label="Send Multi-Vehicle Inquiry"><span class="btn-label">Send Multi-Vehicle Inquiry</span></button>
          <p class="form-note">Submitting an inquiry does not reserve vehicles or create a binding purchase.</p>
          <p class="form-error" hidden></p>
        </form>
      </div></section>
""",
    "saved",
)

page(
    "privacy.html",
    "Privacy Policy | Auto Asset Market",
    "How Auto Asset Market collects and uses information from listings, inquiries, financing requests, and reviews.",
    "",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / Privacy</p><h1>Privacy Policy</h1><p>Last updated: November 14, 2026</p></div></section>
      <section class="section"><div class="container prose">
        <h2>1. Overview</h2>
        <p>Auto Asset Market (“we,” “us,” or “our”) operates an online marketplace for repossessed, bank-recovered, and lender-owned vehicles. This Privacy Policy explains what information we collect when you browse listings, submit inquiries, apply for financing assistance, leave reviews, or otherwise use the site.</p>
        <p>By using our site, you agree to this Policy. If you do not agree, please do not submit personal information or use our forms.</p>
        <h2>2. Information we collect</h2>
        <h3>Information you provide</h3>
        <ul>
          <li>Name, email address, phone number, and mailing address when required on inquiry forms</li>
          <li>Inquiry details, preferred contact method, and message content</li>
          <li>Stock / listing IDs you reference</li>
          <li>Financing application details (employment status, income, preferred down payment)</li>
          <li>Review content and optional email when you post a review</li>
        </ul>
        <h3>Information collected automatically</h3>
        <ul>
          <li>Browser type, device type, and general usage data</li>
          <li>Pages viewed and referral source when available</li>
          <li>Local browser storage used for saved vehicles, reviews, and form confirmations</li>
        </ul>
        <h2>3. How we use information</h2>
        <ul>
          <li>Respond to vehicle inquiries and contact requests</li>
          <li>Coordinate next steps with buyers and, where applicable, sellers or lenders</li>
          <li>Review financing requests and route them for lender consideration</li>
          <li>Improve listings, site performance, and customer support</li>
          <li>Display customer reviews you choose to submit publicly</li>
          <li>Protect the integrity and security of the platform</li>
        </ul>
        <p>We do not sell your personal information. We do not use inquiry data for unrelated marketing spam.</p>
        <h2>4. Sharing</h2>
        <p>We may share information with service providers that help operate hosting, email, or form delivery; with sellers, lenders, or transport partners when needed to fulfill an inquiry or delivery; and with legal authorities when required by law or to protect rights, safety, or property.</p>
        <h2>5. Storage &amp; security</h2>
        <p>We use reasonable administrative and technical measures to protect information, including HTTPS where the site is hosted. No method of transmission or storage is 100% secure. Do not send payment card numbers through inquiry forms.</p>
        <p>Report suspected phishing to <a href="mailto:sales@autoassetmarket.com">sales@autoassetmarket.com</a>.</p>
        <h2>6. Cookies &amp; local data</h2>
        <p>The site uses local storage for saved vehicles, reviews you post in this browser, and a copy of form submissions so confirmation pages can show what you sent. You can clear that data in your browser settings. Disabling storage limits saved vehicles and locally posted reviews.</p>
        <h2>7. Your choices</h2>
        <ul>
          <li>You may request access to or correction of personal information you submitted</li>
          <li>You may ask us to delete inquiry records we control, subject to legal retention needs</li>
          <li>You may opt out of non-essential communications by emailing us</li>
        </ul>
        <p>To make a privacy request, email sales@autoassetmarket.com with the subject line “Privacy Request.”</p>
        <h2>8. Contact</h2>
        <p>Auto Asset Market<br />Email: <a href="mailto:sales@autoassetmarket.com">sales@autoassetmarket.com</a></p>
        <p><a href="legal.html">Terms &amp; Legal →</a></p>
      </div></section>
""",
    "privacy",
)

page(
    "legal.html",
    "Terms & Legal | Auto Asset Market",
    "Marketplace terms for listings, inquiries, financing requests, and repossessed vehicle purchases.",
    "",
    """
      <section class="page-hero"><div class="container"><p class="crumbs"><a href="index.html">Home</a> / Legal</p><h1>Terms &amp; Legal</h1><p>Last updated: November 14, 2026</p></div></section>
      <section class="section"><div class="container prose">
        <h2>1. Acceptance of terms</h2>
        <p>By accessing or using Auto Asset Market (the “Site”), you agree to these Terms &amp; Legal disclosures and our <a href="privacy.html">Privacy Policy</a>. If you do not agree, do not use the Site.</p>
        <h2>2. Marketplace role</h2>
        <p>Auto Asset Market is a listing and inquiry platform that works with individuals, bank representatives, lenders, and other financial institutions to present repossessed, bank-recovered, and lender-owned vehicles. Unless we expressly state otherwise in writing for a specific transaction, we are not the vehicle seller, title holder, lender, auction house, or finance company.</p>
        <p>Purchase contracts, title transfer, payment instructions, and delivery arrangements are handled between you and the applicable seller, lender, or service partner.</p>
        <h2>3. Listings &amp; availability</h2>
        <ul>
          <li>Listings may change, sell, or be withdrawn without notice</li>
          <li>Prices shown are asking prices and may exclude tax, title, registration, and transport</li>
          <li>Photos, mileage, and specs are provided for buyer evaluation and may be updated</li>
          <li>Submitting an inquiry does not reserve a vehicle or create a binding purchase</li>
        </ul>
        <h2>4. Vehicle condition</h2>
        <p>Repossessed and lender-recovered vehicles are typically sold AS IS / WHERE IS, without warranty of merchantability or fitness for a particular purpose, except where required by law or expressly stated in writing.</p>
        <p>Buyers are responsible for inspecting units, verifying VIN and title status, and confirming registration requirements in their state.</p>
        <h2>5. Financing</h2>
        <p>Financing tools on this Site are request forms only. Submitting an application does not guarantee approval, a rate, a payment amount, or final terms. Final decisions rest with third-party lenders.</p>
        <h2>6. Inquiries &amp; documents</h2>
        <p>When you submit a vehicle inquiry or financing request, you confirm that the information is accurate. A reference number, if provided, is for tracking only and does not create a contract by itself.</p>
        <h2>7. Intellectual property</h2>
        <p>The Auto Asset Market name, logos, site design, text, photographs, videos, and other materials are owned by Auto Asset Market or its licensors. You may not copy, scrape, mirror, or republish Site content for commercial use without prior written permission.</p>
        <h2>8. Limitation of liability</h2>
        <p>To the fullest extent permitted by law, Auto Asset Market and its operators are not liable for indirect, incidental, special, consequential, or punitive damages, or for lost profits, arising from your use of the Site, reliance on listings, or dealings with third-party sellers, lenders, or transporters.</p>
        <p>Our total liability for any claim relating to the Site shall not exceed one hundred U.S. dollars (USD $100), except where prohibited by law.</p>
        <h2>9. Governing law</h2>
        <p>These terms are governed by the laws of the United States and the state in which principal operations are maintained, without regard to conflict-of-law rules. We may update these terms from time to time. Continued use after changes means you accept the revised terms.</p>
        <h2>10. Contact</h2>
        <p>Auto Asset Market<br />Email: <a href="mailto:sales@autoassetmarket.com">sales@autoassetmarket.com</a></p>
        <p><a href="privacy.html">Privacy Policy →</a></p>
      </div></section>
""",
    "legal",
)

page(
    "inquiry-submitted.html",
    "Inquiry Submitted | Auto Asset Market",
    "Your vehicle inquiry was received.",
    "contact",
    """
      <section class="section"><div class="container success-wrap panel">
        <p class="eyebrow">Inquiry Received</p>
        <h1>Inquiry Submitted</h1>
        <p id="inquiry-lead" data-template="Thank you, {name}. Your inquiry has been received. A specialist will follow up with availability and next steps.">Thank you. Your inquiry has been received. A specialist will follow up with availability and next steps.</p>
        <p>Reference <strong id="reference">—</strong></p>
        <dl class="summary" id="inquiry-summary" hidden></dl>
        <p>We typically respond within one business day. Submitting an inquiry does not reserve a vehicle or create a binding purchase.</p>
        <div class="btn-row">
          <a class="btn btn-dark" href="inventory.html">Browse Available Vehicles</a>
          <a class="btn btn-outline-dark" href="how-it-works.html">How Buying Works</a>
          <a class="btn btn-outline-dark" href="contact.html">Submit Another Inquiry</a>
          <a class="btn btn-outline-dark" href="financing.html">Apply for Financing</a>
        </div>
      </div></section>
""",
    "inquiry-submitted",
)

page(
    "financing-submitted.html",
    "Financing Application Submitted | Auto Asset Market",
    "Your financing request was received.",
    "financing",
    """
      <section class="section"><div class="container success-wrap panel">
        <p class="eyebrow">Application Received</p>
        <h1>Financing Application Submitted</h1>
        <p id="financing-lead" data-template="Thank you, {name}. Your financing request has been received and will be reviewed by a specialist.">Thank you. Your financing request has been received and will be reviewed by a specialist.</p>
        <p>Reference <strong id="reference">—</strong></p>
        <dl class="summary" id="financing-summary" hidden></dl>
        <p>Lender approval required. Financing, interest rates, and down payment requirements depend on lender approval. Submitting an application does not guarantee financing or final terms.</p>
        <div class="btn-row">
          <a class="btn btn-dark" href="inventory.html">Browse Available Vehicles</a>
          <a class="btn btn-outline-dark" href="contact.html">Contact Support</a>
          <a class="btn btn-outline-dark" href="financing.html">Submit Another Application</a>
        </div>
      </div></section>
""",
    "financing-submitted",
)

print("done")
