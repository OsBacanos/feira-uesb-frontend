import './styles.css';

export const metadata = {
  title: 'Feira UESB',
  description: 'Catálogo de produtos e barracas da feira comunitária da UESB.',
  icons: { icon: '/marca-feira-uesb.svg' }
};

export default function RootLayout({ children }) {
  return <html lang="pt-BR">
    <head>
      <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f%5B%5D=switzer%401&display=swap" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pacifico&display=swap" />
    </head>
    <body>{children}</body>
  </html>;
}
