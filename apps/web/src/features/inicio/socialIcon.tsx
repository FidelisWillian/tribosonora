export function IconeRede({ tipo }: { tipo: "instagram" | "facebook" | "youtube" | "whatsapp" | "site" }) {
  if (tipo === "instagram") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle className="home-rede-ponto" cx="17.55" cy="6.55" r="1.25"/></svg>;
  if (tipo === "facebook") return <svg viewBox="0 0 24 24" aria-hidden="true"><circle className="home-rede-cheia" cx="12" cy="12" r="11"/><path className="home-rede-f" d="M13.6 21V13h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.7V3.2c-.3 0-1.3-.2-2.5-.2-2.7 0-4.5 1.6-4.5 4.6v2.2H7.8V13h2.1v8"/></svg>;
  if (tipo === "youtube") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect className="home-rede-cheia" x="1.5" y="4.5" width="21" height="15" rx="4.5"/><path className="home-rede-play" d="M10 8.2 16 12l-6 3.8Z"/></svg>;
  if (tipo === "whatsapp") return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.2 11.5a8.2 8.2 0 0 1-12 7.2L4 20l1.25-4.05A8.2 8.2 0 1 1 20.2 11.5Z" />
      <path className="home-rede-cheia" d="M8.15 7.1c-.4-.4-1-.3-1.3.2l-.7 1.1c-.4.6-.3 1.3 0 2.1 1.1 2.4 3.2 4.6 5.7 5.7.8.3 1.6.2 2.2-.2l.9-.8c.4-.3.3-.8-.1-1.1l-1.9-1.3c-.3-.2-.6-.2-.9.1l-.6.8c-.2.2-.4.2-.7.1-.9-.5-1.9-1.4-2.4-2.3-.1-.2-.1-.4.1-.6l.6-.8c.2-.3.2-.6 0-.9Z" />
    </svg>
  );
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c-3.2 3.2-4.7 6.5-4.7 10S8.8 18.8 12 22M12 2c3.2 3.2 4.7 6.5 4.7 10S15.2 18.8 12 22M3.6 7.5h16.8M3.6 16.5h16.8"/></svg>;
}
