import SocialImage from "@/components/SocialImage";

export default function NotFound() {
  return (
    <main className="admin-panel">
      <SocialImage />
      <h1>Página no encontrada</h1>
      <p>La página que buscás no existe o la publicación ya no está disponible.</p>
      <a className="button-link primary" href="/">
        Volver al inicio
      </a>
    </main>
  );
}
