import re
from html.parser import HTMLParser
from urllib.parse import urlparse

LINE_BREAK_TAGS = {"br", "p", "div", "li", "h1", "h2", "h3", "h4", "ul", "ol"}
HEADING_TAGS = {"h1", "h2", "h3", "h4"}
VOID_TAGS = {"br", "img", "hr", "meta", "link", "input"}
IMAGE_HOSTS = ("steamstatic.com", "steamusercontent.com", "steampowered.com")


class PatchHtmlParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks: list[dict] = []
        self.stack: list[dict] = []
        self.line: list[str] = []
        self.bold_text: list[str] = []


    def _inside(self, key: str) -> bool:
        return any(tag.get(key) for tag in self.stack)

    def _skipping(self) -> bool:
        return self._inside("unfurl") and not self._inside("snippet")

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class") or ""

        if tag in LINE_BREAK_TAGS:
            self._flush()

        if tag == "img":
            if not self._inside("unfurl"):
                self._add_image(attrs.get("src"), attrs.get("data-fallback-src"))
            return
        if tag in VOID_TAGS:
            return

        self.stack.append({
            "tag": tag,
            "bold": tag in ("b", "strong"),
            "heading": tag in HEADING_TAGS or "bb_h" in classes,
            "item": tag == "li",
            "unfurl": "js-unfurl" in classes and tag == "div" and "bbCodeBlock" in classes,
            "snippet": "contentRow-snippet" in classes,
        })

    def handle_endtag(self, tag):
        if tag in VOID_TAGS:
            return
        if tag in LINE_BREAK_TAGS:
            self._flush()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i]["tag"] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        if self._skipping():
            return
        self.line.append(data)
        if self._inside("bold"):
            self.bold_text.append(data)

    def close(self):
        super().close()
        self._flush()

    def _add_image(self, src, fallback=None):
        if not is_allowed_image(src):
            return
        block = {"type": "image", "src": src}
        if is_allowed_image(fallback):
            block["fallback"] = fallback
        self.blocks.append(block)

    def _flush(self):
        text = clean_text("".join(self.line))
        bold = clean_text("".join(self.bold_text))
        self.line, self.bold_text = [], []
        if not text or re.fullmatch(r"[-–_=*\s]+", text):  # пустые строки и разделители вроде «------»
            return

        if self._inside("heading"):
            kind = "heading"
        elif self._inside("item"):
            kind = "item"
        elif re.match(r"^[-–•]\s+", text):
            kind = "item"
            text = re.sub(r"^[-–•]\s+", "", text)
        elif bold == text and len(text) <= 80:
            kind = "heading"
        else:
            kind = "text"
        self.blocks.append({"type": kind, "text": text})


def is_allowed_image(url: str | None) -> bool:
    if not url:
        return False
    parsed = urlparse(url)
    return parsed.scheme == "https" and (parsed.hostname or "").endswith(IMAGE_HOSTS)


def clean_text(text: str) -> str:
    text = text.replace("\\[", "[").replace("\\]", "]")
    return re.sub(r"\s+", " ", text).strip()


MAJOR_PATCH_CHANGES = 100


def classify_patch(title: str, blocks: list[dict]) -> str:

    changes = sum(1 for block in blocks if block["type"] == "item")
    if changes >= MAJOR_PATCH_CHANGES:
        return "major"
    if re.search(r"\b(minor|hotfix)\b", title or "", re.IGNORECASE):
        return "minor"
    return "major"


def parse_patch_html(html: str) -> list[dict]:
    parser = PatchHtmlParser()
    parser.feed(html or "")
    parser.close()
    return parser.blocks
