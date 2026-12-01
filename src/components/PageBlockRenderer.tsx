import Link from "next/link";
import { sanitizeCustomHtml, isSafeUrl } from "@/lib/sanitize";

export interface PageBlock {
  id: string;
  type:
    | "section"
    | "heading"
    | "paragraph"
    | "image"
    | "video"
    | "gallery"
    | "button"
    | "member_list"
    | "activity_list";
  content?: string;
  level?: number;
  mediaUrl?: string;
  caption?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  orgSlug?: string;
  items?: string[];
}

interface PageBlockRendererProps {
  blocks: PageBlock[];
  customHtml?: string | null;
}

export function PageBlockRenderer({ blocks, customHtml }: PageBlockRendererProps) {
  const safeSanitizedHtml = customHtml ? sanitizeCustomHtml(customHtml) : "";

  return (
    <div className="space-y-8">
      {blocks.map((block) => {
        switch (block.type) {
          case "heading": {
            const Tag = block.level === 1 ? "h1" : block.level === 3 ? "h3" : "h2";
            return (
              <Tag
                key={block.id}
                className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {block.content}
              </Tag>
            );
          }

          case "paragraph":
            return (
              <p key={block.id} className="max-w-3xl text-base leading-relaxed text-zinc-300">
                {block.content}
              </p>
            );

          case "section":
            return (
              <div
                key={block.id}
                className="border border-white/10 bg-[#0E0E12] p-6 sm:p-8"
              >
                <p className="text-base leading-relaxed text-zinc-200">{block.content}</p>
              </div>
            );

          case "image":
            if (!block.mediaUrl || !isSafeUrl(block.mediaUrl)) return null;
            return (
              <figure key={block.id} className="overflow-hidden border border-white/10 bg-[#0A0A0D]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={block.mediaUrl}
                  alt={block.caption || "Gambar halaman"}
                  loading="lazy"
                  className="max-h-[520px] w-full object-cover"
                />
                {block.caption && (
                  <figcaption className="border-t border-white/10 px-4 py-2.5 text-xs text-zinc-400">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );

          case "video":
            if (!block.mediaUrl || !isSafeUrl(block.mediaUrl)) return null;
            return (
              <div key={block.id} className="overflow-hidden border border-white/10 bg-black">
                <video controls playsInline className="max-h-[520px] w-full">
                  <source src={block.mediaUrl} />
                </video>
              </div>
            );

          case "gallery":
            if (!block.items || block.items.length === 0) return null;
            return (
              <div key={block.id} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {block.items.filter((u) => isSafeUrl(u)).map((url, idx) => (
                  <div key={`${block.id}-${idx}`} className="aspect-[4/3] overflow-hidden border border-white/10 bg-zinc-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Galeri ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            );

          case "button":
            if (!block.buttonLabel || !block.buttonUrl || !isSafeUrl(block.buttonUrl)) {
              return null;
            }
            return (
              <div key={block.id}>
                <Link
                  href={block.buttonUrl}
                  className="inline-flex items-center bg-red-600 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-red-500"
                >
                  {block.buttonLabel}
                </Link>
              </div>
            );

          default:
            return null;
        }
      })}

      {safeSanitizedHtml && (
        <div className="border border-white/10 bg-[#0B0B0F] p-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            Sandboxed Custom Content
          </p>
          <iframe
            title="Custom Content Sandbox"
            sandbox=""
            srcDoc={`<!doctype html><html><head><style>body{margin:0;padding:12px;background:#0b0b0f;color:#e4e4e7;font-family:system-ui,sans-serif;line-height:1.6;}a{color:#ef4444;}</style></head><body>${safeSanitizedHtml}</body></html>`}
            className="min-h-[220px] w-full border-0 bg-[#0B0B0F]"
          />
        </div>
      )}
    </div>
  );
}
