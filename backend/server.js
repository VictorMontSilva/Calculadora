// backend/server.js (ESM)
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// Serve os arquivos estáticos do frontend (pasta public/)
app.use(express.static(path.join(__dirname, "..", "public")));

// util: parseia número e retorna NaN se inválido
const toNum = (v) => {
  if (v === undefined || v === null || v === "") return NaN;
  return Number(v);
};

// Função de 1º grau: ax + b
function funcaoPrimeiroGrau(a, b, x) {
  return a * x + b;
}

// Função de 2º grau: ax² + bx + c
function funcaoSegundoGrau(a, b, c, x) {
  return a * x * x + b * x + c;
}

app.post("/calcular", (req, res) => {
  const { tipo } = req.body;

  try {
    if (tipo === "basica") {
      const op = req.body.op;
      const A = toNum(req.body.a);
      const B = toNum(req.body.b);
      if (isNaN(A) || isNaN(B)) return res.status(400).json({ erro: "Valores inválidos" });

      let resultado;
      switch (op) {
        case "+": resultado = A + B; break;
        case "-": resultado = A - B; break;
        case "*": resultado = A * B; break;
        case "/":
          if (B === 0) return res.status(400).json({ erro: "Divisão por zero" });
          resultado = A / B; break;
        default: return res.status(400).json({ erro: "Operação inválida" });
      }
      return res.json({ resultado });
    }

    if (tipo === "primeiro") {
      const A = toNum(req.body.a);
      const B = toNum(req.body.b);
      const X = toNum(req.body.x);
      if (isNaN(A) || isNaN(B) || isNaN(X)) return res.status(400).json({ erro: "Valores inválidos" });
      const resultado = funcaoPrimeiroGrau(A, B, X);
      return res.json({ resultado });
    }

    if (tipo === "segundo") {
      const A = toNum(req.body.a);
      const B = toNum(req.body.b);
      const C = toNum(req.body.c);
      const X = toNum(req.body.x);
      if (isNaN(A) || isNaN(B) || isNaN(C) || isNaN(X)) return res.status(400).json({ erro: "Valores inválidos" });
      const resultado = funcaoSegundoGrau(A, B, C, X);
      return res.json({ resultado });
    }

    return res.status(400).json({ erro: "Tipo inválido" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: "Erro ao calcular" });
  }
});

// fallback: enviar index.html para qualquer rota (útil quando abrir /)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor backend rodando em http://localhost:${PORT}`));
