# Codec

A lightweight encoding/decoding tool for CTF competitions. Auto-detect and decode/encode 30+ encoding formats.

## Features

- **Auto Decode**: Paste any encoded text and automatically detect the encoding type
- **Manual Mode**: Select specific encoding type to encode or decode
- **30+ Encodings**: Base64, Hex, URL, Binary, Morse, Brainfuck, DNA, and more
- **Chain Analysis**: Multi-layer decoding with step-by-step visualization
- **i18n**: English & Chinese language support
- **Responsive**: Works on desktop and mobile

## Supported Encodings

| Category | Encodings |
|----------|-----------|
| Base | Base64, Base64URL, Base32, Hex, ASCII, URL, Binary, Octal |
| Classical | ROT13, Caesar, Atbash, Vigenere, Rail Fence, Affine, Polybius, Bifid |
| Special | Morse Code, NATO Alphabet, Tap Code, Braille |
| Geek | Brainfuck, Ook!, JSFuck, UUencode, HTML Entities, Unicode, Quoted-Printable |
| CTF | DNA Encoding, Emoji, JWT, Kaomoji |
| Hash | MD5, SHA-1, SHA-256, SHA-512, CRC32 (detection only) |

## Tech Stack

- Vue 3 + TypeScript
- Vite
- Tailwind CSS
- Vue Router

## Development

```bash
pnpm install
pnpm dev
```

## Build

```bash
pnpm build
```

Output will be in the `dist/` directory.

## Deploy to Cloudflare Pages

1. Push to GitHub
2. Connect repo in Cloudflare Pages
3. Set build command: `pnpm build`
4. Set output directory: `dist`

## License

MIT
