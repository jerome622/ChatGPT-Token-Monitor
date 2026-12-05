import { encode } from "gpt-tokenizer/encoding/o200k_base";
// Compte exact o200k_base (tokenizer des modèles GPT-4o / GPT-5) ; le texte « <|endoftext|> » est compté comme du texte normal.
window.__ctmCount = s => encode(s, { disallowedSpecial: new Set() }).length;
