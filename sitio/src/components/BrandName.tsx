import { Earth } from "lucide-react";

/** Logo de texto: TERRAGL🌐BAL. */
export default function BrandName() {
  return (
    <span className="brand-name" data-no-translate="true">
      <span aria-hidden="true">
        TERRAGL
        <Earth className="brand-o" strokeWidth={2.4} />
        BAL
      </span>
      <span className="sr-only">TERRAGLOBAL</span>
    </span>
  );
}
