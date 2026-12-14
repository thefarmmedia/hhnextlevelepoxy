"""Regenerate the shared static header after editing navigation links."""
from pathlib import Path
from html import escape
import re

ROOT = Path(__file__).resolve().parents[1]

def group(title, links):
    anchors = '\n'.join(f'<a href="/{slug}.html">{escape(label)}</a>' for slug,label in links)
    return f'<div><strong>{escape(title)}</strong>\n{anchors}\n</div>'

def menu(title, *groups):
    return f'<details><summary>{title}</summary><div class="hh-panel cols-{len(groups)}">\n' + '\n'.join(groups) + '\n</div></details>'

def cities(names):
    return [('areas-'+name.lower().replace(' ','-'), name) for name in names]

services = menu('Services',
    group('Residential', [
        ('services-residential-garage-floor-coatings','Garage floors'),
        ('services-residential-basement-floor-coatings','Basement floors'),
        ('services-residential-patio-coatings','Patios & porches'),
        ('services','All services →')]),
    group('Commercial', [('services-commercial-'+kind+'-floor-coatings',label) for kind,label in [
        ('warehouse','Warehouses'),('office','Offices'),('restaurant','Restaurants'),
        ('retail','Retail stores'),('showroom','Showrooms'),('school','Schools'),('church','Churches')]]),
    group('Concrete services', [
        ('services-flooring-services-surface-preparation','Surface preparation'),
        ('services-flooring-services-joint-filling','Joint filling'),
        ('services-flooring-services-self-leveling','Self-leveling'),
        ('services-flooring-services-baseboard-installation','Baseboards'),
        ('services-flooring-services-exterior-concrete-sealing','Exterior sealing')]))
areas = menu('Areas',
    group('Service areas', cities(['Richmond','Kearney','Kansas City','Liberty','Independence','Blue Springs'])),
    group('More communities', cities(['Cameron','Carrollton','Chillicothe','Lexington','Odessa','Warrensburg'])+[('areas','All service areas →')]))
floors = menu('Floor Types', group('Flooring systems', [
    ('services-floor-types-flake-system-flooring','Flake systems'),
    ('services-floor-types-epoxy-flooring','Epoxy flooring'),
    ('services-floor-types-polyaspartic-flooring','Polyaspartic coatings'),
    ('services-floor-types-metallic-epoxy-flooring','Metallic epoxy'),
    ('services-floor-types-solid-color-epoxy','Solid color epoxy'),
    ('services-floor-types-grind-and-seal','Grind & seal')]))
resources = menu('Resources', group('Plan your project', [
    ('gallery','Project gallery'),('colors','Color options'),('instant-quote','Price calculator'),
    ('blog-epoxy-flooring-cost','Flooring cost guide'),('contact','Contact us')]))
blog = menu('Blog', group('Choosing a floor', [
    ('blog-epoxy-flooring-cost','Epoxy flooring costs'),
    ('blog-epoxy-vs-polyaspartic','Epoxy vs. polyaspartic'),
    ('blog-epoxy-flooring-kansas-city-climate','Kansas City weather'),
    ('blog-basement-epoxy-moisture','Basement moisture'),
    ('blog-commercial-epoxy-flooring-kansas-city','Commercial floors'),
    ('blog','All articles →')]),group('Prep & care', [
    ('blog-grind-concrete-before-epoxy','Grinding concrete'),
    ('blog-epoxy-over-existing-concrete','Coating old concrete'),
    ('blog-epoxy-installation-time','Installation & cure time'),
    ('blog-how-to-clean-epoxy-floor','Cleaning epoxy'),
    ('blog-why-epoxy-floors-fail','Why coatings fail')]))
header = f"""<!-- HH navigation -->
<nav class="hh-nav" aria-label="Main">
<div class="hh-bar">
<a href="/" aria-label="HH Next-Level Epoxy home"><img src="/logo.png" alt="HH Next-Level Epoxy" height="52"></a>
<button type="button" aria-label="Menu" aria-controls="hh-links" aria-expanded="false">☰</button>
<div id="hh-links">
<a href="/about.html">About</a>
{services}
{areas}
{floors}
{resources}
{blog}
<a class="hh-price" href="/instant-quote.html">⚡ Instant Price</a>
<a class="hh-quote" href="/contact.html">Get Free Quote →</a>
</div>
</div>
</nav>
<!-- End HH navigation -->"""
for page in ROOT.glob('*.html'):
    source = page.read_bytes().decode()
    updated, count = re.subn('<!-- HH navigation -->.*?<!-- End HH navigation -->', header, source, flags=re.S)
    if count != 1:
        raise ValueError(page)
    page.write_bytes(updated.encode())
