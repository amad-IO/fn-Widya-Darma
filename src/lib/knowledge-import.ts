export async function readKnowledgeFile(file: File) {
  const extension = file.name.split(".").at(-1)?.toLowerCase();
  if (extension !== "md" && extension !== "markdown" && extension !== "pdf") {
    throw new Error("Pilih file PDF atau Markdown.");
  }
  if (file.size > 10 * 1024 * 1024) throw new Error("Ukuran file maksimal 10 MB.");

  const content = (extension === "pdf" ? await readPdf(file) : await file.text()).trim();
  if (!content) throw new Error(extension === "pdf"
    ? "PDF ini tidak memiliki teks yang bisa dibaca. Gunakan PDF dengan teks yang bisa disalin."
    : "File Markdown kosong.");

  const heading = extension === "pdf" ? undefined : /^# +(.+)$/m.exec(content)?.[1]?.trim();
  return {
    title: (heading || file.name.replace(/\.[^.]+$/, "")).slice(0, 255),
    content,
  };
}

async function readPdf(file: File) {
  const { getDocument, GlobalWorkerOptions, PasswordException } = await import("pdfjs-dist");
  GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).href;
  const task = getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  try {
    const document = await task.promise;
    const pages: string[] = [];
    for (let index = 1; index <= document.numPages; index++) {
      const page = await document.getPage(index);
      const { items } = await page.getTextContent();
      pages.push(items.map((item) => "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "").join("").trim());
      page.cleanup();
    }
    return pages.join("\n\n");
  } catch (error) {
    if (error instanceof PasswordException) throw new Error("PDF terkunci. Pilih PDF tanpa kata sandi.");
    throw new Error("PDF tidak dapat dibaca. Coba buka file atau pilih PDF lain.");
  } finally {
    await task.destroy();
  }
}
