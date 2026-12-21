import { useEffect, useState } from "react";
import { ContentCarousel } from "@/components/common/content-carousel";
import {
  buildCommonsMediaSearchPage,
  buildCommonsSearchUrl,
  parseCommonsMediaResponse,
  type CommonsMediaItem,
} from "@/lib/walkthruism/commons-media";
import "@/styles/wikimedia-media.css";

type Props = { searchTerm: string; entityLabel: string; lang: string };
type LoadState = "loading" | "ready" | "error";

export function WikimediaMediaCarousel({ searchTerm, entityLabel, lang }: Props) {
  const isId = lang === "id";
  const [items, setItems] = useState<CommonsMediaItem[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const query = searchTerm.trim().slice(0, 120);

  useEffect(() => {
    if (!query) {
      setItems([]);
      setState("ready");
      return;
    }
    const controller = new AbortController();
    setState("loading");

    fetch(buildCommonsSearchUrl(query), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Wikimedia Commons request failed");
        return response.json() as Promise<unknown>;
      })
      .then((payload) => {
        if (controller.signal.aborted) return;
        setItems(parseCommonsMediaResponse(payload, 6));
        setState("ready");
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setItems([]);
        setState("error");
      });

    return () => controller.abort();
  }, [query]);

  return (
    <section className="commons-media" aria-labelledby="commons-media-title">
      <header className="commons-media__heading">
        <div>
          <p className="commons-media__eyebrow">WIKIMEDIA COMMONS / MEDIA</p>
          <h2 id="commons-media-title">{isId ? "Media berlisensi terbuka" : "Open-licensed media"}</h2>
          <p>{isId
            ? "Gambar yang cocok dengan entri ini. Lisensi dan kredit sumber ditampilkan di setiap gambar."
            : "Images matching this entry. The file license and source credit stay attached to each image."}</p>
        </div>
      </header>

      {state === "loading" ? (
        <p className="commons-media__status" role="status" aria-live="polite">
          {isId ? "Mencari berkas berlisensi terbuka…" : "Searching open-licensed files…"}
        </p>
      ) : state === "error" ? (
        <p className="commons-media__status" role="status">
          {isId ? "Commons tidak dapat dijangkau sekarang." : "Wikimedia Commons could not be reached right now."}
        </p>
      ) : items.length > 0 ? (
        <ContentCarousel label={(isId ? "Gambar untuk " : "Images for ") + entityLabel} className="commons-media__carousel">
          {items.map((item) => (
            <article key={item.id} className="commons-media__item content-carousel__item">
              <a href={item.sourceUrl} target="_blank" rel="noreferrer noopener" className="commons-media__image-link">
                <img src={item.imageUrl} alt={entityLabel + ": " + item.title} loading="lazy" decoding="async" />
              </a>
              <div className="commons-media__caption">
                <strong>{item.title}</strong>
                {item.artist ? <p>{item.artist}</p> : null}
                <div className="commons-media__credits">
                  <a href={item.sourceUrl} target="_blank" rel="noreferrer noopener">{isId ? "Halaman sumber" : "Source file"}</a>
                  {item.licenseUrl
                    ? <a href={item.licenseUrl} target="_blank" rel="noreferrer noopener">{item.license}</a>
                    : <span>{item.license}</span>}
                </div>
              </div>
            </article>
          ))}
        </ContentCarousel>
      ) : (
        <div className="commons-media__empty">
          <p>{isId
            ? "Belum ada gambar yang memenuhi filter lisensi untuk entri ini. Kami tidak menampilkan gambar tanpa sumber yang jelas."
            : "No images with a verified compatible license were found for this entry. Unattributed images are not shown."}</p>
          <a href={buildCommonsMediaSearchPage(query)} target="_blank" rel="noreferrer noopener">
            {isId ? "Cari langsung di Wikimedia Commons" : "Search Wikimedia Commons"}
          </a>
        </div>
      )}
      <p className="commons-media__license-note">{isId
        ? "Filter lisensi: CC0, CC BY, CC BY-SA, dan public domain. Periksa kembali halaman berkas sebelum penggunaan ulang."
        : "License filter: CC0, CC BY, CC BY-SA and public domain. Verify the file page before reuse."}</p>
    </section>
  );
}
