import { HEAD_TIDY } from "@/lib/headTidy";

const run = () => new Function(HEAD_TIDY)();

describe("HEAD_TIDY", () => {
  afterEach(() => {
    document.head.innerHTML = "";
  });

  it("removes the whitespace Netlify injects into <head>, which broke hydration", () => {
    document.head.innerHTML =
      '<meta charset="utf-8">\n<!-- This site is hosted on Netlify. --><meta name="viewport" content="x">  <title>T</title>';
    run();
    const kinds = [...document.head.childNodes].map((n) => n.nodeType);
    expect(kinds).not.toContain(Node.TEXT_NODE);
    expect(document.head.querySelectorAll("meta")).toHaveLength(2);
    // Comments don't upset hydration, so they stay.
    expect(kinds).toContain(Node.COMMENT_NODE);
  });

  it("keeps text inside head elements", () => {
    document.head.innerHTML = "<title>Jamil</title><style> .a{} </style>";
    run();
    expect(document.title).toBe("Jamil");
    expect(document.head.querySelector("style").textContent).toBe(" .a{} ");
  });
});
