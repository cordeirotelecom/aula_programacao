import { cp, mkdir, rm, stat } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const entries = [
  'arduino',
  'c',
  'cpp',
  'dados_ia',
  'esp32',
  'integracao',
  'java',
  'laboratorio',
  'mobile_iot',
  'python',
  'redes',
  'sistemas_embarcados',
  'ux_design',
  'web',
  'ABRIR_NO_VSCODE.bat',
  'COMECE_AQUI.bat',
  'LEIA-ME.html',
  'LEIA-ME.txt',
  'abrir_laboratorio.bat',
  'executar.ps1',
  'instalar_professor.ps1',
  'mapa_curso.html',
  'preparar_aula.ps1',
  'preparar_aluno.ps1',
  'rodar.ps1',
];

for (const entry of entries) {
  const source = resolve(root, entry);
  const destination = resolve(dist, entry);
  try {
    const info = await stat(source);
    await rm(destination, { recursive: true, force: true });
    if (info.isDirectory()) {
      await mkdir(destination, { recursive: true });
    }
    await cp(source, destination, { recursive: true, force: true });
    console.log(`Copiado: ${entry}`);
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.warn(`Ignorado (não encontrado): ${entry}`);
      continue;
    }
    throw error;
  }
}
