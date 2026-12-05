import Image from "next/image";
import Link from "next/link";

export type Tool = {
  title: string;
  text: string;
  href: string;
  link: string;
  img?: { src: string; alt: string; w: number; h: number };
};

export function ToolGrid({ tools, cols }: { tools: Tool[]; cols: 2 | 4 }) {
  return (
    <ul className={`rs-tools is-${cols}`}>
      {tools.map((t) => (
        <li key={t.href} className="rs-tool">
          {t.img && (
            <div className="rs-tool-img">
              <Image src={t.img.src} alt={t.img.alt} width={t.img.w} height={t.img.h} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 290px" />
            </div>
          )}
          <div className="rs-tool-body">
            <h3 className="rs-h3">{t.title}</h3>
            <p>{t.text}</p>
            <Link href={t.href} className="rs-textlink">
              {t.link} <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
