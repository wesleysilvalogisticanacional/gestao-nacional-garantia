#!/usr/bin/env node

const required = [
  'NEXT_PUBLIC_APP_URL',
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
];

const errors = [];
const warnings = [];

if (process.env.NEXT_PUBLIC_DEMO_MODE !== 'false') {
  errors.push('NEXT_PUBLIC_DEMO_MODE deve ser exatamente "false" em produção.');
}

for (const name of required) {
  const value = process.env[name]?.trim();
  if (!value) errors.push(`${name} não configurada.`);
  if (value && /^(changeme|todo|example|placeholder)/i.test(value)) {
    errors.push(`${name} contém valor de placeholder.`);
  }
}

for (const name of ['NEXT_PUBLIC_APP_URL', 'NEXT_PUBLIC_SUPABASE_URL']) {
  const value = process.env[name];
  if (!value) continue;
  try {
    const url = new URL(value);
    if (name === 'NEXT_PUBLIC_APP_URL' && url.protocol !== 'https:') {
      errors.push('NEXT_PUBLIC_APP_URL deve usar HTTPS em produção.');
    }
  } catch {
    errors.push(`${name} deve ser uma URL válida.`);
  }
}

const maxImport = Number(process.env.MAX_IMPORT_MB || 15);
if (!Number.isFinite(maxImport) || maxImport <= 0 || maxImport > 100) {
  errors.push('MAX_IMPORT_MB deve ser um número entre 1 e 100.');
}

const maxRows = Number(process.env.MAX_IMPORT_ROWS || 50000);
if (!Number.isInteger(maxRows) || maxRows <= 0 || maxRows > 250000) {
  errors.push('MAX_IMPORT_ROWS deve ser um inteiro entre 1 e 250000.');
}

if (process.env.NODE_ENV !== 'production') {
  warnings.push('NODE_ENV não está definido como production neste preflight.');
}

if (errors.length) {
  console.error('\n❌ Preflight de produção falhou:\n');
  for (const error of errors) console.error(`  - ${error}`);
  if (warnings.length) {
    console.error('\nAvisos:');
    for (const warning of warnings) console.error(`  - ${warning}`);
  }
  process.exit(1);
}

console.log('✅ Preflight de produção aprovado.');
for (const warning of warnings) console.log(`⚠️  ${warning}`);
