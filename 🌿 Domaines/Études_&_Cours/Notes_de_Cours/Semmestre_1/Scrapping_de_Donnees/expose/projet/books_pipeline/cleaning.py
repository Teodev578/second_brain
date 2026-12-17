"""Fonctions pures de nettoyage, typage, validation et hachage (stdlib uniquement)."""

from __future__ import annotations

import hashlib
import re
import unicodedata
from datetime import datetime, timezone
from urllib.parse import urlsplit, urlunsplit

RATING_MAP: dict[str, int] = {
    "one": 1,
    "two": 2,
    "three": 3,
    "four": 4,
    "five": 5,
}

_CURRENCY_PATTERNS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"(?:f\s*cfa|fcfa|xof)\b", re.IGNORECASE), "XOF"),
    (re.compile(r"£"), "GBP"),
    (re.compile(r"€|eur\b", re.IGNORECASE), "EUR"),
    (re.compile(r"\$|usd\b", re.IGNORECASE), "USD"),
    (re.compile(r"\b\d[\d\s\.]*\s*f\b", re.IGNORECASE), "XOF"),
]


def _repair_mojibake(text: str) -> str:
    """Corrige les séquences UTF-8 interprétées à tort en Latin-1 (ex. 'Â£')."""
    if "Â" in text or "Ã" in text:
        try:
            return text.encode("latin-1").decode("utf-8")
        except UnicodeError:
            return text.replace("Â£", "£").replace("Â€", "€")
    return text


def clean_text(raw: str | None) -> str:
    """Normalise une chaîne brute (Unicode NFKC, mojibake, espaces multiples)."""
    if raw is None:
        return ""
    repaired = _repair_mojibake(str(raw))
    normalized = unicodedata.normalize("NFKC", repaired)
    return re.sub(r"\s+", " ", normalized).strip()


def _detect_currency(text: str) -> str | None:
    """Détecte le code devise ISO à partir d'une chaîne de prix nettoyée."""
    for pattern, code in _CURRENCY_PATTERNS:
        if pattern.search(text):
            return code
    return None


def _parse_numeric_amount(numeric_part: str, currency: str | None) -> float | None:
    """Convertit la partie numérique d'un prix en float selon la devise."""
    compact = numeric_part.replace(" ", "")
    if not compact:
        return None

    # En zone FCFA/XOF, les montants sont entiers et '.' ou ' ' séparent les milliers.
    if currency == "XOF":
        digits_only = re.sub(r"[.,](?=\d{3}(?:[.,]|$))", "", compact)
        digits_only = digits_only.replace(",", ".")
        try:
            return float(digits_only)
        except ValueError:
            return None

    if "," in compact and "." in compact:
        if compact.rfind(",") > compact.rfind("."):
            compact = compact.replace(".", "").replace(",", ".")
        else:
            compact = compact.replace(",", "")
    elif "," in compact:
        if re.search(r",\d{1,2}$", compact):
            compact = compact.replace(",", ".")
        else:
            compact = compact.replace(",", "")

    try:
        return float(compact)
    except ValueError:
        return None


def parse_price(raw: str | None) -> tuple[float | None, str | None]:
    """Extrait (montant, devise) depuis une chaîne brute ou retourne (None, None)."""
    text = clean_text(raw)
    if not text:
        return None, None

    currency = _detect_currency(text)
    match = re.search(r"\d[\d\s.,]*\d|\d+", text)
    if not match:
        return None, None

    amount = _parse_numeric_amount(match.group(0), currency)
    if amount is None:
        return None, None
    return amount, currency or "UNKNOWN"


def parse_rating(raw: str | None) -> int | None:
    """Convertit une note textuelle ('One'..'Five') ou un chiffre en entier 1..5."""
    text = clean_text(raw).lower()
    if not text:
        return None
    for word, value in RATING_MAP.items():
        if word in text:
            return value
    digit_match = re.search(r"\b([1-5])\b", text)
    if digit_match:
        return int(digit_match.group(1))
    return None


def parse_stock(raw: str | None) -> int:
    """Extrait la quantité en stock depuis 'In stock (22 available)' (0 sinon)."""
    text = clean_text(raw)
    if not text:
        return 0
    match = re.search(r"(\d+)\s+available", text, re.IGNORECASE)
    if match:
        return int(match.group(1))
    if "in stock" in text.lower():
        return 1
    return 0


def canonicalize_url(url: str | None) -> str:
    """Supprime le fragment et normalise le schéma/hôte pour la déduplication."""
    cleaned = clean_text(url)
    if not cleaned:
        return ""
    parts = urlsplit(cleaned)
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), parts.path, parts.query, ""))


def compute_content_hash(title: str, source_url: str) -> str:
    """Calcule une empreinte SHA-256 déterministe (16 hex) sur titre + URL canonique."""
    key = f"{clean_text(title).lower()}|{canonicalize_url(source_url)}"
    return hashlib.sha256(key.encode("utf-8")).hexdigest()[:16]


def clean_book_item(raw_item: dict) -> dict:
    """Nettoie et enrichit un item brut de livre."""
    title = clean_text(raw_item.get("title"))
    price, currency = parse_price(raw_item.get("price"))
    rating = parse_rating(raw_item.get("rating"))
    availability = clean_text(raw_item.get("availability")) or "Unknown"
    stock_qty = parse_stock(availability)
    source_url = canonicalize_url(raw_item.get("source_url"))
    scraped_at = clean_text(raw_item.get("scraped_at")) or datetime.now(timezone.utc).isoformat()
    content_hash = compute_content_hash(title, source_url)

    return {
        "content_hash": content_hash,
        "title": title,
        "price": price,
        "currency": currency,
        "rating": rating,
        "stock_qty": stock_qty,
        "availability": availability,
        "source_url": source_url,
        "scraped_at": scraped_at,
    }


def validate_book_item(item: dict) -> None:
    """Valide les champs critiques d'un livre ; lève ValueError si invalide."""
    if not item.get("title"):
        raise ValueError("Titre vide après normalisation")
    price = item.get("price")
    if price is None or not isinstance(price, (int, float)) or price <= 0:
        raise ValueError(f"Prix invalide ou absent ({price!r})")
    if not item.get("source_url"):
        raise ValueError("URL source manquante")


def normalize_togo_price_record(raw_record: dict) -> dict:
    """Normalise un relevé de prix local (Lomé / Togo) exprimé en FCFA (XOF)."""
    product = clean_text(raw_record.get("product"))
    vendor = clean_text(raw_record.get("vendor")) or "Boutique non précisée"
    price, currency = parse_price(raw_record.get("raw_price"))
    date_iso = clean_text(raw_record.get("observed_at")) or datetime.now(timezone.utc).date().isoformat()
    valid = bool(product) and price is not None and price > 0

    return {
        "product": product,
        "vendor": vendor,
        "price": int(price) if valid and currency == "XOF" and price.is_integer() else price,
        "currency": currency if valid else None,
        "observed_at": date_iso,
        "valid": valid,
        "reason": "OK" if valid else "Montant manquant ou non numérique",
    }
