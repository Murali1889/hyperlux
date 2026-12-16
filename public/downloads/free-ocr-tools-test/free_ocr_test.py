#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
free_ocr_test.py: the docsapi.co free OCR test, run on December 16, 2026.

What it does
  1. generate: renders pages with exact ground truth, nine kinds that people
     bring to a free OCR tool (6 of each by default, 54 pages):
       screenshot  a settings screen at 1x (1280 x 800 pixels, 12 to 22 px text)
       letter300   a typed business letter at 300 DPI
       letter150   the same kind of letter at 150 DPI (rendered at 300, shrunk)
       twocol      a two-column newsletter page at 300 DPI
       table       an invoice with a 10-row line-item table at 300 DPI
       receipt     a narrow thermal-style receipt at 203 DPI, 1-bit
       small8      a terms page set in 8 point type at 300 DPI
       spanish     a Spanish letter with accents, n-tilde and inverted marks
       scan        a 300 DPI letter with slight skew, noise, blur and JPEG
  2. run: reads every page with each free engine and keeps the raw output.
       cli        Tesseract CLI, default settings (tesseract IMG stdout)
       cli_psm6   Tesseract CLI with --psm 6 (control: tesseract.js's page mode)
       tjs        tesseract.js v5 in Node, createWorker("eng", 1), its defaults
                  (this is what docsapi.co/tools/free-ocr runs in the browser)
       tjs_psm3   tesseract.js with page mode 3 (control: the CLI's page mode)
       vision     Apple's Vision framework, VNRecognizeTextRequest, accurate
       vision_es  Vision with es-ES first, on the Spanish pages only
       ocrmypdf   OCRmyPDF sidecar text, only if --ocrmypdf is given
  3. score: writes per_page.csv, summary.csv and engine_agreement.csv.
     Vision is scored twice: "vision" joins lines in the order Vision returns
     them; "vision_rows" groups lines that share a baseline into one row.

Metrics
  char_acc        1 - CER over the whole page, in reading order (Levenshtein,
                  whitespace collapsed, case and punctuation kept, floor 0)
  char_acc_lines  same, but each ground-truth line is matched wherever it is in
                  the output, so reading order does not count
  word_acc        share of ground-truth words found exactly in the output,
                  order ignored (multiset match)
  num_acc         word_acc restricted to words that contain a digit
  accent_word_acc word_acc restricted to words with an accent, n-tilde or an
                  inverted mark (Spanish pages)
  cols_kept       two-column pages: 1 if every column A line comes before every
                  column B line in the output, else 0
  cols_order      two-column pages: share of (column A line, column B line) pairs
                  that come out with the column A line first (1.0 = columns kept)
  rows_intact     table pages: share of the 10 line-item rows whose 5 cells all
                  come out on one output line, left to right (fuzzy cell match)
  failed          1 if the engine refused the page (OCRmyPDF exits with an error on a
                  72 DPI screenshot); failed pages are left out of every mean
  seconds         wall time per page. CLI and OCRmyPDF: one process per page.
                  tesseract.js: one recognize() call with the worker already
                  loaded. Vision: one perform() call in a running process.

Requirements
  macOS (for Vision and the fonts at FONT_DIR), Python 3.9+, numpy, opencv-python,
  pillow, rapidfuzz, Tesseract 5 with eng.traineddata, Node 18+ with
  tesseract.js@5 installed somewhere (pass its node_modules folder), swiftc.

Usage
  python3 free_ocr_test.py all OUT --tjs-modules /path/to/node_modules
  python3 free_ocr_test.py generate OUT --seed 2026 --per-type 6
  python3 free_ocr_test.py run OUT --tjs-modules DIR [--ocrmypdf /path/to/ocrmypdf]
  python3 free_ocr_test.py score OUT
  python3 free_ocr_test.py sample OUT PAGE_ID x0 y0 x1 y1 OUT.png [--width 1200]

The generated images are not shipped; the seed rebuilds them exactly.
"""

import argparse
import csv
import json
import os
import platform
import random
import shutil
import statistics
import subprocess
import sys
import time
import unicodedata
from collections import Counter

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from rapidfuzz import fuzz
from rapidfuzz.distance import Levenshtein

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIR = "/System/Library/Fonts/Supplemental"
FONT_FILES = {
    "Arial": ("Arial.ttf", "Arial Bold.ttf"),
    "Times New Roman": ("Times New Roman.ttf", "Times New Roman Bold.ttf"),
    "Georgia": ("Georgia.ttf", "Georgia Bold.ttf"),
    "Verdana": ("Verdana.ttf", "Verdana Bold.ttf"),
    "Trebuchet MS": ("Trebuchet MS.ttf", "Trebuchet MS Bold.ttf"),
    "Tahoma": ("Tahoma.ttf", "Tahoma Bold.ttf"),
}
DOC_FONTS = ["Arial", "Times New Roman", "Georgia", "Verdana", "Trebuchet MS"]
UI_FONTS = ["Arial", "Verdana", "Tahoma"]
MONO_FONT = "/System/Library/Fonts/Menlo.ttc"
TESSERACT = shutil.which("tesseract") or "/opt/homebrew/bin/tesseract"
PAGE_TYPES = ["screenshot", "letter300", "letter150", "twocol", "table",
              "receipt", "small8", "spanish", "scan"]

_font_cache = {}


def font(name, px, bold=False):
    key = (name, int(px), bold)
    if key not in _font_cache:
        reg, bld = FONT_FILES[name]
        _font_cache[key] = ImageFont.truetype(os.path.join(FONT_DIR, bld if bold else reg), int(px))
    return _font_cache[key]


def pt_px(pt, dpi):
    return pt * dpi / 72.0


# ----------------------------------------------------------------- text banks

FIRST = ["Maya", "Daniel", "Priya", "Owen", "Grace", "Samuel", "Lena", "Marcus", "Hannah",
         "Victor", "Nora", "Elijah", "Ruth", "Tomas", "Alice", "Henry", "Leah", "Felix"]
LAST = ["Patel", "Okafor", "Brennan", "Lindqvist", "Moreau", "Haddad", "Kowalski", "Tanaka",
        "Fischer", "Abernathy", "Delgado", "Whitfield", "Novak", "Sorensen", "Achebe", "Kerr"]
CO_A = ["Northfield", "Harbor", "Bluestone", "Redwood", "Lakeside", "Summit", "Cedar",
        "Granite", "Pioneer", "Riverbend", "Ashford", "Kestrel"]
CO_B = ["Supply", "Logistics", "Dental", "Properties", "Foods", "Electric", "Analytics",
        "Print", "Freight", "Insurance", "Builders", "Optics"]
CO_C = ["Co.", "Inc.", "LLC", "Ltd.", "Group"]
STREET = ["Maple", "Oak", "Pine", "Elm", "Cedar", "Main", "Market", "Harbor", "Hill",
          "Lake", "Willow", "Union"]
STREET_T = ["Street", "Avenue", "Road", "Lane", "Drive", "Boulevard"]
CITY = [("Springfield", "IL"), ("Portland", "OR"), ("Madison", "WI"), ("Columbus", "OH"),
        ("Austin", "TX"), ("Denver", "CO"), ("Raleigh", "NC"), ("Tucson", "AZ"),
        ("Albany", "NY"), ("Boise", "ID"), ("Savannah", "GA"), ("Duluth", "MN")]
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
          "September", "October", "November", "December"]
WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
GOODS = ["office chairs", "printer toner", "copy paper", "shipping labels", "safety gloves",
         "replacement filters", "desk lamps", "network cables", "storage bins", "floor mats"]

EN_SENT = [
    "Thank you for your order of {date}, which left our {city} warehouse on schedule.",
    "Please find enclosed invoice {inv} for {amount}, covering the {goods} delivered last month.",
    "Payment is due within {days} days of the invoice date.",
    "If you have already paid this balance, please disregard this notice.",
    "Our records show a remaining balance of {amount} on account {acct}.",
    "The revised quote includes {num} units at {amount2} each, before tax.",
    "We have updated the delivery address to {street}, {cityst}.",
    "A late fee of {pct}% will be applied to balances older than {days} days.",
    "Please call {person} at {phone} if any of these figures look wrong.",
    "The review meeting has moved to {weekday}, {date}, at {time} in room {room}.",
    "Attached you will find the signed lease for the unit at {street}.",
    "Your new policy number is {policy}, effective {date}.",
    "We received {num} boxes, but {num2} of them were damaged in transit.",
    "The credit of {amount} will appear on your next statement.",
    "Our office will be closed on {date} for the holiday.",
    "To avoid delays, include the reference {ref} with every payment.",
    "Please review the enclosed schedule and return a signed copy by {date}.",
    "The inspection found {num2} items that need repair before the closing date.",
    "Shipping charges of {amount2} were added because the order weighed {num} pounds.",
    "We appreciate your patience while we correct the billing error.",
    "Questions about this letter can be sent to {email}.",
    "The total for the quarter came to {amount}, up {pct}% from last year.",
    "A technician will visit {street} on {weekday} between {time} and noon.",
    "The warranty covers parts and labor for {num2} years from the date of purchase.",
    "We will refund the difference of {amount2} to the card ending in {last4}.",
    "Your account was opened on {date} and is now in good standing.",
    "The second shipment of {goods} is expected to arrive by {date}.",
    "Please keep this letter with your records for at least {num2} years.",
    "We have attached a copy of the original purchase order, number {po}.",
    "The rate for additional hours remains {amount2} per hour through the end of the year.",
]

TERMS_SENT = [
    "The customer agrees to pay all invoices within {days} days of the invoice date.",
    "Balances not paid when due accrue interest at {pct}% per month until paid in full.",
    "Either party may end this agreement with {num2} days written notice.",
    "Goods remain the property of the seller until payment has been received in full.",
    "Claims for damaged or missing items must be made within {num2} business days of delivery.",
    "Returned goods are subject to a restocking fee of {pct}% of the purchase price.",
    "The seller is not liable for delays caused by events beyond its reasonable control.",
    "Prices exclude sales tax, which will be added where required by law.",
    "This agreement is governed by the laws of the state in which the seller is located.",
    "Any change to these terms must be made in writing and signed by both parties.",
    "Deposits are not refundable once work has begun on a custom order.",
    "The buyer must inspect all goods on arrival and report defects within {num2} days.",
    "Credit limits may be reviewed at any time and changed with {num2} days notice.",
    "Warranty claims require proof of purchase and the original serial number.",
    "Disputed amounts must be identified in writing before the due date of the invoice.",
    "Orders over {amount} may require a deposit of {pct}% before they ship.",
    "Personal information is used only to process orders and is never sold.",
    "If any part of these terms is found invalid, the rest remains in force.",
]

ES_FIRST = ["Lucía", "Andrés", "María José", "Sofía", "Raúl", "Inés", "Jesús", "Álvaro",
            "Begoña", "Ramón", "Noemí", "Joaquín"]
ES_LAST = ["Muñoz", "Ibáñez", "Núñez", "Peña", "Gómez", "Martínez", "Sánchez", "Pérez",
           "Rodríguez", "Hernández", "Díaz", "López", "Ramírez", "Jiménez", "Álvarez", "Castaño"]
ES_CITY = ["Málaga", "León", "Cádiz", "Córdoba", "Logroño", "Bogotá", "Medellín",
           "Querétaro", "Mérida", "San Sebastián", "Cáceres", "Jaén"]
ES_MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
             "septiembre", "octubre", "noviembre", "diciembre"]
ES_DAYS = ["lunes", "martes", "miércoles", "jueves", "viernes"]
ES_CO = ["Distribuciones", "Construcciones", "Óptica", "Imprenta", "Transportes", "Clínica"]
ES_STREET = ["Calle de la Ribera", "Avenida de Andalucía", "Plaza de España", "Calle Cañada Real",
             "Paseo de la Estación", "Calle del Médico Pérez"]
ES_SENT = [
    "Gracias por su pedido del {fecha}, que salió de nuestro almacén de {ciudad} a tiempo.",
    "Adjuntamos la factura {inv} por un importe de {importe}, correspondiente a los artículos entregados el mes pasado.",
    "El pago vence a los {dias} días de la fecha de la factura.",
    "Si ya ha pagado este saldo, por favor ignore este aviso.",
    "Según nuestros registros, queda un saldo pendiente de {importe} en la cuenta {acct}.",
    "¿Podría confirmar la dirección de envío antes del {fecha}?",
    "¡Muchas gracias por su confianza en nuestro equipo!",
    "La reunión se trasladó al {dia} {fecha}, a las {hora}, en la sala {sala}.",
    "Le recordamos que la póliza número {poliza} entra en vigor el {fecha}.",
    "Recibimos {num} cajas, pero {num2} llegaron dañadas durante el envío.",
    "El crédito de {importe} aparecerá en su próximo extracto bancario.",
    "Nuestra oficina permanecerá cerrada el {fecha} por el día festivo.",
    "Para evitar retrasos, incluya la referencia {ref} en cada pago.",
    "La inspección encontró {num2} elementos que necesitan reparación antes del cierre.",
    "Disculpe las molestias mientras corregimos el error de facturación.",
    "Puede enviar sus preguntas sobre esta carta a {email}.",
    "El total del trimestre fue de {importe}, un aumento del {pct}% respecto al año pasado.",
    "Le adjuntamos también el último informe técnico y la versión revisada del contrato.",
    "¿Necesita más información? Llámenos al {telefono} de lunes a viernes.",
    "La garantía cubre la reparación o sustitución del equipo durante un año.",
    "Según el acuerdo, la cuota mensual será de {importe2} a partir de enero.",
    "El técnico visitará la oficina de {ciudad} el {dia} por la mañana.",
    "Hemos actualizado la dirección de facturación a {calle}, {ciudad}.",
    "Conserve esta carta junto con sus documentos durante al menos {num2} años.",
]


def money(rng, lo=12, hi=9800):
    v = rng.uniform(lo, hi)
    return "${:,.2f}".format(v)


def es_money(rng, lo=12, hi=9800):
    v = rng.uniform(lo, hi)
    s = "{:,.2f}".format(v)  # 1,234.56
    s = s.replace(",", "X").replace(".", ",").replace("X", ".")
    return s + " €"


def en_fill(rng):
    city, st = rng.choice(CITY)
    p = rng.choice(FIRST) + " " + rng.choice(LAST)
    return {
        "date": "{} {}, 2026".format(rng.choice(MONTHS), rng.randint(1, 28)),
        "city": city,
        "cityst": "{}, {} {:05d}".format(city, st, rng.randint(10000, 99999)),
        "inv": "INV-{}".format(rng.randint(10000, 99999)),
        "amount": money(rng, 120, 9800),
        "amount2": money(rng, 8, 400),
        "goods": rng.choice(GOODS),
        "days": rng.choice([15, 30, 45, 60]),
        "acct": "{}-{}".format(rng.randint(1000, 9999), rng.randint(100000, 999999)),
        "num": rng.randint(12, 480),
        "num2": rng.randint(2, 9),
        "street": "{} {} {}".format(rng.randint(10, 9999), rng.choice(STREET), rng.choice(STREET_T)),
        "pct": rng.choice(["1.5", "2", "3.25", "4", "5", "8.5", "12"]),
        "person": p,
        "phone": "({}) {}-{:04d}".format(rng.randint(201, 989), rng.randint(200, 989), rng.randint(0, 9999)),
        "weekday": rng.choice(WEEKDAYS),
        "time": "{}:{:02d} a.m.".format(rng.randint(8, 11), rng.choice([0, 15, 30, 45])),
        "room": "{}{:02d}".format(rng.randint(1, 6), rng.randint(1, 40)),
        "policy": "PL-{}-{}".format(rng.randint(100, 999), rng.randint(10000, 99999)),
        "ref": "{}{}".format(rng.choice("ABCDEFGHJKLMNPRSTUVWXYZ"), rng.randint(100000, 999999)),
        "email": "{}.{}@{}.com".format(rng.choice(FIRST).lower(), rng.choice(LAST).lower(),
                                       rng.choice(CO_A).lower()),
        "last4": "{:04d}".format(rng.randint(0, 9999)),
        "po": "PO {}".format(rng.randint(100000, 999999)),
    }


def es_fill(rng):
    return {
        "fecha": "{} de {} de 2026".format(rng.randint(1, 28), rng.choice(ES_MONTHS)),
        "ciudad": rng.choice(ES_CITY),
        "inv": "F-{}".format(rng.randint(10000, 99999)),
        "importe": es_money(rng, 120, 9800),
        "importe2": es_money(rng, 20, 600),
        "dias": rng.choice([15, 30, 45, 60]),
        "acct": "{}-{}".format(rng.randint(1000, 9999), rng.randint(100000, 999999)),
        "num": rng.randint(12, 480),
        "num2": rng.randint(2, 9),
        "pct": rng.choice(["2", "3", "4,5", "6", "8", "12"]),
        "dia": rng.choice(ES_DAYS),
        "hora": "{}:{:02d}".format(rng.randint(9, 18), rng.choice([0, 15, 30, 45])),
        "sala": "{}{:02d}".format(rng.randint(1, 6), rng.randint(1, 40)),
        "poliza": "{}-{}".format(rng.randint(100, 999), rng.randint(10000, 99999)),
        "ref": "{}{}".format(rng.choice("ABCDEFGHJKLMNPRSTUVWXYZ"), rng.randint(100000, 999999)),
        "email": "{}.{}@{}.es".format(rng.choice(["lucia", "andres", "ines", "raul", "sofia"]),
                                      rng.choice(["munoz", "ibanez", "pena", "gomez", "diaz"]),
                                      rng.choice(["ribera", "almacen", "imprenta", "clinica"])),
        "telefono": "{} {} {} {}".format(rng.randint(910, 989), rng.randint(10, 99),
                                         rng.randint(10, 99), rng.randint(10, 99)),
        "calle": "{} {}".format(rng.choice(ES_STREET), rng.randint(2, 180)),
    }


def paragraphs(rng, bank, fill, n_par, lo, hi):
    pool = list(range(len(bank)))
    rng.shuffle(pool)
    out = []
    k = 0
    for _ in range(n_par):
        sents = []
        for _ in range(rng.randint(lo, hi)):
            if k >= len(pool):
                rng.shuffle(pool)
                k = 0
            sents.append(bank[pool[k]].format(**fill(rng)))
            k += 1
        out.append(" ".join(sents))
    return out


def wrap(text, f, max_w):
    words = text.split(" ")
    lines, cur = [], ""
    for w in words:
        trial = w if not cur else cur + " " + w
        if f.getlength(trial) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


# ------------------------------------------------------------------ renderers

class Sheet:
    """A white page that records every line of text it draws, in order."""

    def __init__(self, w_in, h_in, dpi, mode="L", size_px=None, bg=255):
        self.dpi = dpi
        if size_px:
            self.w, self.h = size_px
        else:
            self.w, self.h = int(round(w_in * dpi)), int(round(h_in * dpi))
        self.img = Image.new(mode, (self.w, self.h), bg)
        self.d = ImageDraw.Draw(self.img)
        self.lines = []

    def text(self, x, y, s, f, fill=0, record=True, align="left"):
        if align == "right":
            x = x - f.getlength(s)
        elif align == "center":
            x = x - f.getlength(s) / 2
        self.d.text((x, y), s, font=f, fill=fill, anchor="ls")
        if record:
            self.lines.append(s)


def render_letter(rng, dpi, lang="en"):
    fname = rng.choice(DOC_FONTS)
    pt = rng.choice([11, 12])
    s = Sheet(8.5, 11, dpi)
    body = font(fname, pt_px(pt, dpi))
    small = font(fname, pt_px(9.5, dpi))
    head = font(fname, pt_px(16, dpi), bold=True)
    lh = pt_px(pt, dpi) * 1.32
    left = 1.0 * dpi
    width = 6.5 * dpi
    y = 1.0 * dpi + pt_px(16, dpi)
    if lang == "en":
        city, st = rng.choice(CITY)
        company = "{} {} {}".format(rng.choice(CO_A), rng.choice(CO_B), rng.choice(CO_C))
        f = en_fill(rng)
        s.text(left, y, company, head)
        y += pt_px(14, dpi)
        s.text(left, y, "{}, {}, {} {:05d}".format(f["street"], city, st, rng.randint(10000, 99999)), small)
        y += pt_px(12, dpi)
        s.text(left, y, "Tel. {}   {}".format(f["phone"], f["email"]), small)
        y += lh * 2.2
        s.text(left, y, en_fill(rng)["date"], body)
        y += lh * 2
        rfirst, rlast = rng.choice(FIRST), rng.choice(LAST)
        title = rng.choice(["Ms.", "Mr.", "Dr."])
        rc, rs = rng.choice(CITY)
        g = en_fill(rng)
        for line in ["{} {} {}".format(title, rfirst, rlast),
                     "{} {} {}".format(rng.choice(CO_A), rng.choice(CO_B), rng.choice(CO_C)),
                     g["street"], "{}, {} {:05d}".format(rc, rs, rng.randint(10000, 99999))]:
            s.text(left, y, line, body)
            y += lh
        y += lh
        s.text(left, y, "Re: Invoice {}".format(g["inv"]), font(fname, pt_px(pt, dpi), bold=True))
        y += lh * 1.8
        s.text(left, y, "Dear {} {},".format(title, rlast), body)
        y += lh * 1.6
        pars = paragraphs(rng, EN_SENT, en_fill, 3, 3, 4)
        close = ["Sincerely,", "{} {}".format(rng.choice(FIRST), rng.choice(LAST)),
                 rng.choice(["Accounts Receivable", "Office Manager", "Billing Department",
                             "Customer Accounts", "Operations Lead"])]
    else:
        company = "{} {} {}".format(rng.choice(ES_CO), rng.choice(ES_LAST), rng.choice(["S.L.", "S.A."]))
        f = es_fill(rng)
        s.text(left, y, company, head)
        y += pt_px(14, dpi)
        s.text(left, y, "{}, {} {:05d} {}".format(f["calle"], "C.P.", rng.randint(10000, 52999), f["ciudad"]), small)
        y += pt_px(12, dpi)
        s.text(left, y, "Tel. {}   {}".format(f["telefono"], f["email"]), small)
        y += lh * 2.2
        s.text(left, y, "{}, {}".format(rng.choice(ES_CITY), es_fill(rng)["fecha"]), body)
        y += lh * 2
        rfirst, rlast = rng.choice(ES_FIRST), rng.choice(ES_LAST)
        title = rng.choice(["Sra.", "Sr."])
        g = es_fill(rng)
        for line in ["{} {} {}".format(title, rfirst, rlast),
                     "{} {}".format(rng.choice(ES_CO), rng.choice(ES_LAST)),
                     g["calle"], "{} {}".format(rng.randint(10000, 52999), g["ciudad"])]:
            s.text(left, y, line, body)
            y += lh
        y += lh
        s.text(left, y, "Asunto: factura {}".format(g["inv"]), font(fname, pt_px(pt, dpi), bold=True))
        y += lh * 1.8
        greet = "Estimada" if title == "Sra." else "Estimado"
        s.text(left, y, "{} {} {}:".format(greet, title, rlast), body)
        y += lh * 1.6
        pars = paragraphs(rng, ES_SENT, es_fill, 3, 3, 4)
        close = ["Atentamente,", "{} {}".format(rng.choice(ES_FIRST), rng.choice(ES_LAST)),
                 rng.choice(["Departamento de Facturación", "Atención al Cliente", "Dirección Técnica",
                             "Administración"])]
    for p in pars:
        for line in wrap(p, body, width):
            s.text(left, y, line, body)
            y += lh
        y += lh * 0.6
    y += lh * 0.4
    s.text(left, y, close[0], body)
    y += lh * 3
    for line in close[1:]:
        s.text(left, y, line, body)
        y += lh
    return s, {"font": fname, "pt": pt}


def render_twocol(rng, dpi=300):
    fname = rng.choice(DOC_FONTS)
    pt = rng.choice([10, 10.5])
    s = Sheet(8.5, 11, dpi)
    body = font(fname, pt_px(pt, dpi))
    lh = pt_px(pt, dpi) * 1.3
    left = 0.9 * dpi
    gutter = 0.4 * dpi
    colw = (8.5 * dpi - 2 * left - gutter) / 2
    y = 0.9 * dpi + pt_px(20, dpi)
    s.text(left, y, "{} {} {}".format(rng.choice(CO_A), rng.choice(CO_B),
                                      rng.choice(["Quarterly Update", "Customer Newsletter", "Member Bulletin"])),
           font(fname, pt_px(20, dpi), bold=True))
    y += pt_px(16, dpi)
    s.text(left, y, "Issue {}, {} 2026".format(rng.randint(3, 40), rng.choice(MONTHS)), font(fname, pt_px(10, dpi)))
    y += lh * 2
    top = y
    bottom = 11 * dpi - 0.9 * dpi
    rows = int((bottom - top) / lh)
    pars = paragraphs(rng, EN_SENT, en_fill, 12, 3, 5)
    flow = []  # lines, None marks a paragraph gap
    for p in pars:
        flow.extend(wrap(p, body, colw))
        flow.append(None)
    col_lines = [[], []]
    i = 0
    for c in range(2):
        yy = top
        while yy < bottom - lh * 0.2 and i < len(flow):
            item = flow[i]
            i += 1
            if item is None:
                yy += lh * 0.5
                continue
            x = left + c * (colw + gutter)
            s.text(x, yy, item, body)
            col_lines[c].append(item)
            yy += lh
    return s, {"font": fname, "pt": pt, "colA": col_lines[0], "colB": col_lines[1]}


ITEMS = ["Printer toner cartridge", "Ergonomic office chair", "Copy paper case", "Label printer rolls",
         "Monitor arm", "Standing desk frame", "Network switch 24 port", "Shipping boxes large",
         "Safety gloves box", "Replacement air filter", "LED desk lamp", "Cable management kit",
         "Wireless keyboard", "Storage bins set", "Floor mat", "Whiteboard markers",
         "Hand sanitizer refill", "Laptop docking station", "Packing tape", "First aid kit"]


def render_table(rng, dpi=300):
    fname = rng.choice(DOC_FONTS)
    s = Sheet(8.5, 11, dpi)
    pt = 10
    body = font(fname, pt_px(pt, dpi))
    bold = font(fname, pt_px(pt, dpi), bold=True)
    lh = pt_px(pt, dpi) * 1.9
    left = 0.8 * dpi
    right = 8.5 * dpi - 0.8 * dpi
    y = 0.9 * dpi + pt_px(16, dpi)
    city, st = rng.choice(CITY)
    f = en_fill(rng)
    s.text(left, y, "{} {} {}".format(rng.choice(CO_A), rng.choice(CO_B), rng.choice(CO_C)),
           font(fname, pt_px(16, dpi), bold=True))
    y += pt_px(14, dpi)
    s.text(left, y, "{}, {}, {}".format(f["street"], city, st), font(fname, pt_px(9.5, dpi)))
    y += lh * 1.6
    s.text(left, y, "Invoice {}".format(f["inv"]), font(fname, pt_px(14, dpi), bold=True))
    y += lh
    s.text(left, y, "Date: {}".format(f["date"]), body)
    y += lh * 0.8
    s.text(left, y, "Bill to: {}".format(en_fill(rng)["person"]), body)
    y += lh * 1.6
    # columns: Item | Description | Qty | Unit price | Amount
    x_item = left
    x_desc = left + 1.05 * dpi
    x_qty_r = left + 4.45 * dpi
    x_unit_r = left + 5.65 * dpi
    x_amt_r = right
    s.text(x_item, y, "Item", bold, record=False)
    s.text(x_desc, y, "Description", bold, record=False)
    s.text(x_qty_r, y, "Qty", bold, record=False, align="right")
    s.text(x_unit_r, y, "Unit price", bold, record=False, align="right")
    s.text(x_amt_r, y, "Amount", bold, record=False, align="right")
    s.lines.append("Item Description Qty Unit price Amount")
    s.d.line([(left, y + lh * 0.35), (right, y + lh * 0.35)], fill=0, width=max(1, int(dpi / 150)))
    y += lh
    rows = []
    subtotal = 0.0
    for it in rng.sample(ITEMS, 10):
        code = "{}-{}".format(rng.choice("ABCDEFGHKMNPRST"), rng.randint(1000, 9999))
        qty = rng.randint(1, 24)
        unit = round(rng.uniform(3, 450), 2)
        amt = round(qty * unit, 2)
        subtotal += amt
        cells = [code, it, str(qty), "{:,.2f}".format(unit), "{:,.2f}".format(amt)]
        s.text(x_item, y, cells[0], body, record=False)
        s.text(x_desc, y, cells[1], body, record=False)
        s.text(x_qty_r, y, cells[2], body, record=False, align="right")
        s.text(x_unit_r, y, cells[3], body, record=False, align="right")
        s.text(x_amt_r, y, cells[4], body, record=False, align="right")
        s.lines.append(" ".join(cells))
        rows.append(cells)
        y += lh
    y += lh * 0.4
    tax_rate = rng.choice([6.0, 7.25, 8.25, 8.875])
    tax = round(subtotal * tax_rate / 100, 2)
    for label, val in [("Subtotal", subtotal), ("Tax {}%".format(tax_rate), tax), ("Total due", subtotal + tax)]:
        s.text(x_unit_r, y, label, bold if label == "Total due" else body, record=False, align="right")
        s.text(x_amt_r, y, "${:,.2f}".format(val), bold if label == "Total due" else body, record=False, align="right")
        s.lines.append("{} ${:,.2f}".format(label, val))
        y += lh
    return s, {"font": fname, "pt": pt, "rows": rows}


STORE = ["NORTHFIELD MARKET", "HARBOR HARDWARE", "CEDAR PHARMACY", "SUMMIT GROCERY", "PIONEER OFFICE SUPPLY"]
RECEIPT_ITEMS = ["ORGANIC BANANAS", "WHOLE MILK 1GAL", "SOURDOUGH LOAF", "AA BATTERIES 8PK", "PAPER TOWELS 6",
                 "COFFEE BEANS 12OZ", "GREEK YOGURT", "DISH SOAP", "PRINTER PAPER", "LIGHT BULB LED",
                 "CHEDDAR BLOCK", "TRASH BAGS 30CT", "OLIVE OIL 500ML", "SPARKLING WATER", "ROMAINE HEARTS",
                 "PEANUT BUTTER", "CEREAL OATS", "HAND SOAP", "FROZEN PEAS", "GREEN TEA 20CT"]


def render_receipt(rng):
    """Narrow thermal-style receipt: 576 dots wide at 203 DPI, tall narrow mono glyphs, 1-bit."""
    cols = 42
    lines = []
    store = rng.choice(STORE)
    city, st = rng.choice(CITY)
    f = en_fill(rng)
    lines.append(("c", store))
    lines.append(("c", "{}, {} {}".format(f["street"].upper()[:26], city.upper(), st)))
    lines.append(("c", "TEL {}".format(f["phone"])))
    lines.append(("l", "DATE {:02d}/{:02d}/2026  TIME {:02d}:{:02d}".format(
        rng.randint(1, 12), rng.randint(1, 28), rng.randint(8, 21), rng.randint(0, 59))))
    lines.append(("l", "STORE {:04d} REG {:02d} TRANS {}".format(rng.randint(1, 9999), rng.randint(1, 12),
                                                                 rng.randint(10000, 99999))))
    lines.append(("rule", ""))
    total = 0.0
    n = rng.randint(8, 12)
    for it in rng.sample(RECEIPT_ITEMS, n):
        q = rng.choice([1, 1, 1, 2, 3])
        p = round(rng.uniform(0.79, 14.99), 2)
        amt = round(q * p, 2)
        total += amt
        if q > 1:
            lines.append(("lr", it, "{} @ {:.2f}".format(q, p), "{:.2f}".format(amt)))
        else:
            lines.append(("lr", it, "", "{:.2f}".format(amt)))
    lines.append(("rule", ""))
    rate = rng.choice([5.5, 6.0, 7.0, 8.25])
    tax = round(total * rate / 100, 2)
    lines.append(("lr", "SUBTOTAL", "", "{:.2f}".format(total)))
    lines.append(("lr", "TAX {}%".format(rate), "", "{:.2f}".format(tax)))
    lines.append(("lr", "TOTAL", "", "{:.2f}".format(total + tax)))
    card = "{:04d}".format(rng.randint(0, 9999))
    lines.append(("lr", "VISA ****{}".format(card), "", "{:.2f}".format(total + tax)))
    lines.append(("l", "AUTH CODE {:06d}".format(rng.randint(0, 999999))))
    lines.append(("l", "ITEMS SOLD {}".format(n)))
    lines.append(("rule", ""))
    lines.append(("c", "THANK YOU FOR SHOPPING WITH US"))

    def layout(spec):
        kind = spec[0]
        if kind == "c":
            t = spec[1]
            pad = (cols - len(t)) // 2
            return " " * pad + t
        if kind == "l":
            return spec[1]
        if kind == "lr":
            left_t = spec[1] if not spec[2] else spec[1][:18].ljust(19) + spec[2]
            return left_t + " " * max(1, cols - len(left_t) - len(spec[3])) + spec[3]
        return None

    scale = 2
    cell_w, cell_h = 12 * scale, 24 * scale
    width = 576 * scale
    margin = (576 - cols * 12) // 2 * scale
    height = (len(lines) + 4) * cell_h
    canvas = Image.new("L", (width, height), 255)
    mono = ImageFont.truetype(MONO_FONT, int(cell_h * 1.0))
    adv = mono.getlength("M")
    gt = []
    y = cell_h * 2
    for spec in lines:
        t = layout(spec)
        if t is None:
            dd = ImageDraw.Draw(canvas)
            for x in range(margin, width - margin, cell_w):
                dd.rectangle([x, y + cell_h // 2 - scale, x + cell_w // 2, y + cell_h // 2 + scale], fill=0)
            y += cell_h
            continue
        gt.append(t.strip())
        strip = Image.new("L", (int(adv * len(t)) + 4, cell_h), 255)
        ImageDraw.Draw(strip).text((0, int(cell_h * 0.80)), t, font=mono, fill=0, anchor="ls")
        strip = strip.resize((cell_w * len(t), cell_h), Image.LANCZOS)  # narrow the glyphs
        canvas.paste(strip, (margin, y))
        y += cell_h
    small = canvas.resize((576, height // scale), Image.LANCZOS)
    arr = (np.array(small) > 150).astype(np.uint8) * 255  # thermal dots are on or off
    s = Sheet(0, 0, 203, size_px=(arr.shape[1], arr.shape[0]))
    s.img = Image.fromarray(arr)
    s.lines = gt
    return s, {"font": "Menlo, narrowed to 12 x 24 dots", "pt": None}


def render_small8(rng, dpi=300):
    fname = rng.choice(["Arial", "Times New Roman", "Verdana", "Trebuchet MS"])
    s = Sheet(8.5, 11, dpi)
    body = font(fname, pt_px(8, dpi))
    lh = pt_px(8, dpi) * 1.25
    left = 0.9 * dpi
    width = 8.5 * dpi - 2 * left
    y = 0.9 * dpi + pt_px(11, dpi)
    s.text(left, y, "Terms and Conditions of Sale", font(fname, pt_px(11, dpi), bold=True))
    y += lh * 2
    n = 0
    while y < 11 * dpi - 1.2 * dpi:
        n += 1
        sents = paragraphs(rng, TERMS_SENT, en_fill, 1, 2, 4)[0]
        for line in wrap("{}. {}".format(n, sents), body, width):
            if y > 11 * dpi - 0.9 * dpi:
                break
            s.text(left, y, line, body)
            y += lh
        y += lh * 0.4
    return s, {"font": fname, "pt": 8}


def render_screenshot(rng):
    fname = rng.choice(UI_FONTS)
    s = Sheet(0, 0, 72, mode="RGB", size_px=(1280, 800), bg=(246, 247, 249))
    d = s.d
    # top bar
    d.rectangle([0, 0, 1280, 52], fill=(31, 41, 55))
    app = rng.choice(["Ledgerly", "Paywell", "Invoicely", "Booksmith", "Cashnote"])
    nav = ["Dashboard", "Invoices", "Customers", "Reports", "Settings"]
    user = "{} {}".format(rng.choice(FIRST), rng.choice(LAST))
    x = 28
    d.text((x, 32), app, font=font(fname, 16, bold=True), fill=(255, 255, 255), anchor="ls")
    x += font(fname, 16, bold=True).getlength(app) + 44
    for item in nav:
        d.text((x, 32), item, font=font(fname, 14), fill=(209, 213, 219), anchor="ls")
        x += font(fname, 14).getlength(item) + 30
    d.text((1252 - font(fname, 13).getlength(user), 32), user, font=font(fname, 13), fill=(229, 231, 235), anchor="ls")
    s.lines.append(" ".join([app] + nav + [user]))
    # page header
    left = 64
    s.text(left, 92, "Settings / Billing", font(fname, 13), fill=(107, 114, 128))
    s.text(left, 128, "Billing details", font(fname, 22, bold=True), fill=(17, 24, 39))
    s.text(left, 154, "Update the payment method and invoice address for your workspace.", font(fname, 14),
           fill=(75, 85, 99))
    # card
    d.rectangle([left, 176, 1216, 600], fill=(255, 255, 255), outline=(229, 231, 235))
    f = en_fill(rng)
    company = "{} {} {}".format(rng.choice(CO_A), rng.choice(CO_B), rng.choice(CO_C))
    rows = [
        ("Company name", company),
        ("Billing email", f["email"]),
        ("Tax ID", "{}-{}".format(rng.randint(10, 99), rng.randint(1000000, 9999999))),
        ("Plan", rng.choice(["Team, billed monthly", "Business, billed yearly", "Starter, billed monthly"])),
        ("Seats", "{} of {} used".format(rng.randint(3, 18), rng.choice([20, 25, 40]))),
        ("Next invoice", en_fill(rng)["date"]),
        ("Amount due", money(rng, 40, 2400)),
        ("Card on file", "Visa ending in {}, expires {:02d}/{}".format(f["last4"], rng.randint(1, 12),
                                                                     rng.randint(27, 31))),
        ("Billing address", "{}, {}".format(f["street"], f["cityst"])),
    ]
    y = 222
    for label, val in rows:
        d.text((left + 32, y), label, font=font(fname, 13), fill=(107, 114, 128), anchor="ls")
        d.text((left + 260, y), val, font=font(fname, 14), fill=(17, 24, 39), anchor="ls")
        s.lines.append("{} {}".format(label, val))
        d.line([(left + 32, y + 16), (1184, y + 16)], fill=(243, 244, 246))
        y += 42
    # banner
    d.rectangle([left, 620, 1216, 664], fill=(254, 243, 199))
    banner = "Your trial ends on {}. Add a card to keep your data.".format(en_fill(rng)["date"])
    s.text(left + 20, 648, banner, font(fname, 13), fill=(146, 64, 14))
    # buttons
    bf = font(fname, 14)
    d.rounded_rectangle([1216 - 300, 690, 1216 - 196, 728], radius=6, fill=(255, 255, 255), outline=(209, 213, 219))
    d.text((1216 - 248, 714), "Cancel", font=bf, fill=(55, 65, 81), anchor="ms")
    d.rounded_rectangle([1216 - 180, 690, 1216, 728], radius=6, fill=(37, 99, 235))
    d.text((1216 - 90, 714), "Save changes", font=bf, fill=(255, 255, 255), anchor="ms")
    s.lines.append("Cancel Save changes")
    s.text(left, 770, "Last updated {} minutes ago by {}".format(rng.randint(2, 50), user), font(fname, 12),
           fill=(156, 163, 175))
    return s, {"font": fname, "pt": None}


def degrade_scan(img, rng):
    a = np.array(img).astype(np.float32)
    a = a * (238 / 255.0) + 6  # paper tone, slightly gray, no pure white
    angle = rng.uniform(0.5, 1.5) * rng.choice([-1, 1])
    h, w = a.shape
    m = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1.0)
    a = cv2.warpAffine(a, m, (w, h), flags=cv2.INTER_LINEAR, borderValue=244)
    a = cv2.GaussianBlur(a, (0, 0), 0.7)
    nrng = np.random.default_rng(rng.randint(0, 2 ** 31))
    a = a + nrng.normal(0, 6, a.shape)
    a = np.clip(a, 0, 255).astype(np.uint8)
    return Image.fromarray(a), angle


def generate(out, seed, per_type, types):
    pages_dir = os.path.join(out, "pages")
    os.makedirs(pages_dir, exist_ok=True)
    manifest = []
    for ti, ptype in enumerate(PAGE_TYPES):
        if ptype not in types:
            continue
        for i in range(per_type):
            rng = random.Random(seed * 1000 + ti * 100 + i)
            pid = "{}_{:02d}".format(ptype, i + 1)
            meta = {"id": pid, "type": ptype}
            ext = "png"
            if ptype == "screenshot":
                sh, m = render_screenshot(rng)
                dpi = 72
            elif ptype in ("letter300", "letter150", "scan"):
                sh, m = render_letter(rng, 300)
                dpi = 300
                if ptype == "letter150":
                    sh.img = sh.img.resize((sh.w // 2, sh.h // 2), Image.BOX)
                    dpi = 150
                if ptype == "scan":
                    sh.img, ang = degrade_scan(sh.img, rng)
                    m["skew_degrees"] = round(ang, 3)
                    ext = "jpg"
            elif ptype == "spanish":
                sh, m = render_letter(rng, 300, lang="es")
                dpi = 300
            elif ptype == "twocol":
                sh, m = render_twocol(rng)
                dpi = 300
            elif ptype == "table":
                sh, m = render_table(rng)
                dpi = 300
            elif ptype == "receipt":
                sh, m = render_receipt(rng)
                dpi = 203
            elif ptype == "small8":
                sh, m = render_small8(rng)
                dpi = 300
            meta.update(m)
            meta["dpi"] = dpi
            path = os.path.join(pages_dir, "{}.{}".format(pid, ext))
            if ext == "jpg":
                sh.img.save(path, quality=75, dpi=(dpi, dpi))
            else:
                sh.img.save(path, dpi=(dpi, dpi))
            meta["file"] = path
            meta["size_px"] = list(sh.img.size)
            meta["gt"] = "\n".join(sh.lines)
            meta["gt_lines"] = sh.lines
            manifest.append(meta)
    with open(os.path.join(out, "manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1)
    print("generated {} pages in {}".format(len(manifest), pages_dir))


# --------------------------------------------------------------------- engines

def run_engines(out, tjs_modules, ocrmypdf_bin, skip):
    manifest = json.load(open(os.path.join(out, "manifest.json"), encoding="utf-8"))
    raw = os.path.join(out, "raw")
    os.makedirs(raw, exist_ok=True)
    files = [m["file"] for m in manifest]
    lst = os.path.join(out, "files.txt")
    with open(lst, "w") as fh:
        fh.write("\n".join(files) + "\n")
    info = {"platform": platform.platform(), "machine": platform.machine()}
    try:
        info["cpu"] = subprocess.run(["sysctl", "-n", "machdep.cpu.brand_string"], capture_output=True,
                                     text=True).stdout.strip()
    except Exception:
        pass
    info["tesseract"] = subprocess.run([TESSERACT, "--version"], capture_output=True, text=True).stdout.split("\n")[0]

    def cli(name, extra):
        with open(os.path.join(raw, name + ".jsonl"), "w", encoding="utf-8") as fh:
            for f in files:
                t0 = time.perf_counter()
                r = subprocess.run([TESSERACT, f, "stdout"] + extra, capture_output=True, text=True)
                fh.write(json.dumps({"file": f, "seconds": time.perf_counter() - t0, "text": r.stdout},
                                    ensure_ascii=False) + "\n")
        print("done", name)

    if "cli" not in skip:
        cli("cli", [])
        cli("cli_psm6", ["--psm", "6"])
    if "tjs" not in skip:
        node = shutil.which("node") or "node"
        script = os.path.join(HERE, "tjs_ocr.js")
        cache = os.path.join(out, "tjs_cache")
        os.makedirs(cache, exist_ok=True)
        for name, psm in (("tjs", "default"), ("tjs_psm3", "3")):
            r = subprocess.run([node, script, tjs_modules, lst, os.path.join(raw, name + ".jsonl"), psm, cache],
                               capture_output=True, text=True)
            info[name] = r.stderr.strip()[-600:]
            print("done", name, r.returncode)
    if "vision" not in skip:
        binp = os.path.join(out, "vision_ocr")
        subprocess.run(["swiftc", "-O", os.path.join(HERE, "vision_ocr.swift"), "-o", binp], check=True)
        r = subprocess.run([binp, lst, os.path.join(raw, "vision.jsonl")], capture_output=True, text=True)
        info["vision"] = r.stderr.strip()[:4000]
        es = [m["file"] for m in manifest if m["type"] == "spanish"]
        if es:
            lst_es = os.path.join(out, "files_es.txt")
            with open(lst_es, "w") as fh:
                fh.write("\n".join(es) + "\n")
            r = subprocess.run([binp, lst_es, os.path.join(raw, "vision_es.jsonl"), "es-ES,en-US"],
                               capture_output=True, text=True)
            info["vision_es"] = r.stderr.strip()[:600]
        print("done vision")
    if ocrmypdf_bin and "ocrmypdf" not in skip:
        tmp = os.path.join(out, "ocrmypdf_tmp")
        os.makedirs(tmp, exist_ok=True)
        info["ocrmypdf"] = subprocess.run([ocrmypdf_bin, "--version"], capture_output=True, text=True).stdout.strip()
        with open(os.path.join(raw, "ocrmypdf.jsonl"), "w", encoding="utf-8") as fh:
            for f in files:
                side = os.path.join(tmp, "side.txt")
                t0 = time.perf_counter()
                r = subprocess.run([ocrmypdf_bin, "-q", "--output-type", "pdf", "--sidecar", side, f,
                                    os.path.join(tmp, "out.pdf")], capture_output=True, text=True)
                secs = time.perf_counter() - t0
                text = open(side, encoding="utf-8").read() if r.returncode == 0 and os.path.exists(side) else ""
                fh.write(json.dumps({"file": f, "seconds": secs, "text": text, "rc": r.returncode,
                                     "err": r.stderr[-300:]}, ensure_ascii=False) + "\n")
                if os.path.exists(side):
                    os.remove(side)
        print("done ocrmypdf")
    with open(os.path.join(out, "run_info.json"), "w", encoding="utf-8") as fh:
        json.dump(info, fh, indent=1, ensure_ascii=False)


# --------------------------------------------------------------------- scoring

_TRANS = {0x2018: "'", 0x2019: "'", 0x201C: '"', 0x201D: '"', 0x2010: "-", 0x2011: "-", 0x2012: "-",
          0x2013: "-", 0x2014: "-", 0x2212: "-", 0xFB01: "fi", 0xFB02: "fl", 0x00A0: " "}
ACCENTED = set("áéíóúñüÁÉÍÓÚÑÜ¿¡")


def norm(s):
    s = unicodedata.normalize("NFC", s).translate(_TRANS)
    return " ".join(s.split())


def char_acc(gt, ocr):
    g, o = norm(gt), norm(ocr)
    if not g:
        return None
    return max(0.0, 1 - Levenshtein.distance(g, o) / len(g))


def char_acc_lines(gt_lines, ocr):
    o = norm(ocr)
    tot, err = 0, 0
    for line in gt_lines:
        g = norm(line)
        if not g:
            continue
        tot += len(g)
        if not o:
            err += len(g)
            continue
        al = fuzz.partial_ratio_alignment(g, o)
        if len(g) <= len(o):
            window = o[al.dest_start:al.dest_end]
        else:
            window = o
        err += min(len(g), Levenshtein.distance(g, window))
    return 1 - err / tot if tot else None


def bag_acc(gt, ocr, keep=None):
    gw = norm(gt).split(" ")
    ow = norm(ocr).split(" ")
    if keep:
        gw = [w for w in gw if keep(w)]
    if not gw:
        return None
    gc, oc = Counter(gw), Counter(ow)
    return sum((gc & oc).values()) / len(gw)


def has_digit(w):
    return any(ch.isdigit() for ch in w)


def has_accent(w):
    return any(ch in ACCENTED for ch in w)


def two_col(meta, ocr):
    """Locate each column line in the output. The sentences come from templates, so a
    line can also match text elsewhere on the page; such lines are skipped (a line is
    ambiguous if it scores 85 or more against the ground truth with itself blanked out)."""
    o = norm(ocr)
    seq = [("A", norm(l)) for l in meta["colA"]] + [("B", norm(l)) for l in meta["colB"]]
    gt_all = " ".join(g for _, g in seq)
    pos, k = [], 0
    for col, g in seq:
        masked = gt_all[:k] + " " * len(g) + gt_all[k + len(g):]
        k += len(g) + 1
        if len(g) < 20 or fuzz.partial_ratio(g, masked) >= 85:
            continue  # too short or not unique on the page: cannot be placed reliably
        al = fuzz.partial_ratio_alignment(g, o) if o else None
        if al is not None and al.score >= 85 and len(g) <= len(o):
            pos.append((col, al.dest_start))
        else:
            pos.append((col, None))
    a = [p for c, p in pos if c == "A" and p is not None]
    b = [p for c, p in pos if c == "B" and p is not None]
    na = sum(1 for c, _ in pos if c == "A")
    nb = sum(1 for c, _ in pos if c == "B")
    found_ok = na > 0 and nb > 0 and len(a) >= 0.8 * na and len(b) >= 0.8 * nb
    kept = 1 if (found_ok and max(a) < min(b)) else 0
    # share of (column A line, column B line) pairs that come out with the A line first
    pairs = [(p, q) for p in a for q in b]
    order = sum(1 for p, q in pairs if p < q) / len(pairs) if pairs else 0.0
    return kept, order


def row_on_one_line(cells, line):
    toks = norm(line).split(" ")
    idx = 0
    for cell in cells:
        ct = norm(cell).split(" ")
        hit = False
        for j in range(idx, len(toks) - len(ct) + 1):
            if fuzz.ratio(" ".join(toks[j:j + len(ct)]), " ".join(ct)) >= 80:
                idx = j + len(ct)
                hit = True
                break
        if not hit:
            return False
    return True


def table_rows(meta, ocr):
    lines = [l for l in ocr.split("\n") if l.strip()]
    ok = sum(1 for cells in meta["rows"] if any(row_on_one_line(cells, l) for l in lines))
    return ok / len(meta["rows"])


def vision_text(obs, mode):
    if mode == "returned":
        return "\n".join(o["text"] for o in obs)
    items = sorted(((1 - (o["y"] + o["h"] / 2), o["x"], o["h"], o["text"]) for o in obs))
    rows = []
    for cy, x, h, t in items:
        if rows and abs(cy - rows[-1]["cy"]) < 0.5 * min(h, rows[-1]["h"]):
            rows[-1]["items"].append((x, t))
        else:
            rows.append({"cy": cy, "h": h, "items": [(x, t)]})
    return "\n".join(" ".join(t for _, t in sorted(r["items"])) for r in rows)


def load_outputs(out):
    raw = os.path.join(out, "raw")
    res = {}
    for fn in sorted(os.listdir(raw)):
        if not fn.endswith(".jsonl"):
            continue
        name = fn[:-6]
        recs = [json.loads(l) for l in open(os.path.join(raw, fn), encoding="utf-8") if l.strip()]
        if name.startswith("vision"):
            res[name] = {r["file"]: (vision_text(r["obs"], "returned"), r["seconds"], False) for r in recs}
            if name == "vision":
                res["vision_rows"] = {r["file"]: (vision_text(r["obs"], "rows"), r["seconds"], False) for r in recs}
        else:
            # a nonzero return code (OCRmyPDF refusing a file) is a failed page, not a 0% read
            res[name] = {r["file"]: (r["text"], r["seconds"], r.get("rc", 0) != 0) for r in recs}
    return res


ENGINE_ORDER = ["cli", "cli_psm6", "tjs", "tjs_psm3", "vision", "vision_rows", "vision_es", "ocrmypdf"]
FIELDS = ["page", "type", "font", "dpi", "engine", "failed", "seconds", "gt_chars", "gt_words", "gt_accent_words",
          "out_chars", "char_acc", "char_acc_lines", "word_acc", "num_acc", "accent_word_acc", "cols_kept",
          "cols_order", "rows_intact"]


def fmt(v, nd=4):
    if v is None:
        return ""
    if isinstance(v, float):
        return "{:.{}f}".format(v, nd)
    return str(v)


def score(out):
    manifest = json.load(open(os.path.join(out, "manifest.json"), encoding="utf-8"))
    outs = load_outputs(out)
    engines = [e for e in ENGINE_ORDER if e in outs]
    rows = []
    for e in engines:
        for m in manifest:
            if m["file"] not in outs[e]:
                continue
            text, secs, failed = outs[e][m["file"]]
            gwords = norm(m["gt"]).split(" ")
            r = {"page": m["id"], "type": m["type"], "font": m.get("font", ""), "dpi": m["dpi"], "engine": e,
                 "failed": int(failed), "seconds": None if failed else secs, "gt_chars": len(norm(m["gt"])),
                 "gt_words": len(gwords),
                 "gt_accent_words": sum(1 for w in gwords if has_accent(w)) if m["type"] == "spanish" else None,
                 "out_chars": len(norm(text)), "char_acc": char_acc(m["gt"], text),
                 "char_acc_lines": char_acc_lines(m["gt_lines"], text), "word_acc": bag_acc(m["gt"], text),
                 "num_acc": bag_acc(m["gt"], text, has_digit),
                 "accent_word_acc": bag_acc(m["gt"], text, has_accent) if m["type"] == "spanish" else None,
                 "cols_kept": None, "cols_order": None, "rows_intact": None}
            if m["type"] == "twocol":
                r["cols_kept"], r["cols_order"] = two_col(m, text)
            if m["type"] == "table":
                r["rows_intact"] = table_rows(m, text)
            if failed:
                for k in ("char_acc", "char_acc_lines", "word_acc", "num_acc", "accent_word_acc", "cols_kept",
                          "cols_order", "rows_intact"):
                    r[k] = None
            rows.append(r)
    with open(os.path.join(out, "per_page.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(FIELDS)
        for r in rows:
            w.writerow([fmt(r[k], 3 if k == "seconds" else 4) for k in FIELDS])

    def mean(vals):
        vals = [v for v in vals if v is not None]
        return statistics.mean(vals) if vals else None

    sfields = ["engine", "type", "pages", "failed_pages", "char_acc", "char_acc_lines", "word_acc", "num_acc", "accent_word_acc",
               "cols_kept_pages", "cols_order", "rows_intact", "sec_per_page_mean", "sec_per_page_median"]
    srows = []
    for e in engines:
        for t in PAGE_TYPES + ["all"]:
            sel = [r for r in rows if r["engine"] == e and (t == "all" or r["type"] == t)]
            if not sel:
                continue
            srows.append({
                "engine": e, "type": t, "pages": len(sel), "failed_pages": sum(r["failed"] for r in sel),
                "char_acc": mean([r["char_acc"] for r in sel]),
                "char_acc_lines": mean([r["char_acc_lines"] for r in sel]),
                "word_acc": mean([r["word_acc"] for r in sel]),
                "num_acc": mean([r["num_acc"] for r in sel]),
                "accent_word_acc": mean([r["accent_word_acc"] for r in sel]),
                "cols_kept_pages": sum(r["cols_kept"] for r in sel if r["cols_kept"] is not None)
                if t in ("twocol",) else None,
                "cols_order": mean([r["cols_order"] for r in sel]),
                "rows_intact": mean([r["rows_intact"] for r in sel]),
                "sec_per_page_mean": mean([r["seconds"] for r in sel]),
                "sec_per_page_median": statistics.median([r["seconds"] for r in sel if r["seconds"] is not None])
                if any(r["seconds"] is not None for r in sel) else None,
            })
    with open(os.path.join(out, "summary.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(sfields)
        for r in srows:
            w.writerow([fmt(r[k], 3 if k.startswith("sec") else 4) for k in sfields])

    # do the engines give the same text?
    pairs = [("tjs", "cli"), ("tjs", "cli_psm6"), ("tjs_psm3", "cli"), ("cli_psm6", "cli"),
             ("tjs_psm3", "tjs"), ("ocrmypdf", "cli")]
    with open(os.path.join(out, "engine_agreement.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["engine_a", "engine_b", "type", "pages", "identical_pages", "mean_char_diff"])
        for a, b in pairs:
            if a not in outs or b not in outs:
                continue
            for t in PAGE_TYPES + ["all"]:
                sel = [m for m in manifest if (t == "all" or m["type"] == t)
                       and m["file"] in outs[a] and m["file"] in outs[b]
                       and not outs[a][m["file"]][2] and not outs[b][m["file"]][2]]
                if not sel:
                    continue
                same, diffs = 0, []
                for m in sel:
                    x, y = norm(outs[a][m["file"]][0]), norm(outs[b][m["file"]][0])
                    same += x == y
                    diffs.append(Levenshtein.distance(x, y) / max(1, len(norm(m["gt"]))))
                w.writerow([a, b, t, len(sel), same, "{:.4f}".format(statistics.mean(diffs))])
    print("scored {} rows for {} engines".format(len(rows), len(engines)))


def sample(out, pid, box, dest, width=0):
    manifest = json.load(open(os.path.join(out, "manifest.json"), encoding="utf-8"))
    m = [x for x in manifest if x["id"] == pid][0]
    img = Image.open(m["file"]).convert("L").crop(tuple(box))
    if width and img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img = img.quantize(colors=16).convert("L")  # 16 gray levels keep the PNG small
    img.save(dest, optimize=True)
    print(dest, os.path.getsize(dest), "bytes", img.size)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    for name in ("all", "generate", "run", "score"):
        p = sub.add_parser(name)
        p.add_argument("out")
        p.add_argument("--seed", type=int, default=2026)
        p.add_argument("--per-type", type=int, default=6)
        p.add_argument("--types", default=",".join(PAGE_TYPES))
        p.add_argument("--tjs-modules", default=os.environ.get("TJS_MODULES", ""))
        p.add_argument("--ocrmypdf", default="")
        p.add_argument("--skip", default="")
    p = sub.add_parser("sample")
    p.add_argument("out")
    p.add_argument("page")
    p.add_argument("box", nargs=4, type=int)
    p.add_argument("dest")
    p.add_argument("--width", type=int, default=0)
    a = ap.parse_args()
    if a.cmd == "sample":
        sample(a.out, a.page, a.box, a.dest, a.width)
        return
    if a.cmd in ("all", "generate"):
        generate(a.out, a.seed, a.per_type, a.types.split(","))
    if a.cmd in ("all", "run"):
        if not a.tjs_modules and "tjs" not in a.skip:
            sys.exit("pass --tjs-modules (the node_modules folder holding tesseract.js@5) or --skip tjs")
        run_engines(a.out, a.tjs_modules, a.ocrmypdf, a.skip.split(","))
    if a.cmd in ("all", "score"):
        score(a.out)


if __name__ == "__main__":
    main()
