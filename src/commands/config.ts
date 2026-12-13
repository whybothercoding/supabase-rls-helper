import chalk from 'chalk';
import * as fs from 'fs-extra';
import { saveConfig, loadConfig, getBaseUrl, getModel, CONFIG_FILE } from '../lib/config';

export function configShowCommand(): void {
  const envKey = process.env.OPENAI_API_KEY;
  const config = loadConfig();

  if (envKey) {
    console.log(chalk.dim('Source:'), chalk.cyan('OPENAI_API_KEY environment variable'));
    console.log(chalk.dim('Key:   '), maskKey(envKey));
  } else if (!config?.openaiApiKey) {
    console.log(chalk.yellow('No API key configured.'));
    console.log(
      chalk.dim(`Run ${chalk.cyan('rls config set <key>')} to store one, or set OPENAI_API_KEY.`)
    );
  } else {
    console.log(chalk.dim('Source:'), chalk.cyan(CONFIG_FILE));
    console.log(chalk.dim('Key:   '), maskKey(config.openaiApiKey));
  }

  const baseUrl = getBaseUrl();
  if (baseUrl) {
    const urlSource = process.env.OPENAI_BASE_URL ? 'OPENAI_BASE_URL' : CONFIG_FILE;
    console.log(chalk.dim('Base URL:'), chalk.cyan(baseUrl), chalk.dim(`(${urlSource})`));
  }

  console.log(chalk.dim('Model:   '), chalk.cyan(getModel()));
}

export function configSetCommand(key: string): void {
  const trimmed = key.trim();
  if (!trimmed) {
    console.error(chalk.red('Error: API key cannot be empty'));
    process.exit(1);
  }
  const existing = loadConfig() ?? {};
  saveConfig({ ...existing, openaiApiKey: trimmed });
  console.log(chalk.green(`✓ API key saved to ${CONFIG_FILE}`));
  console.log(chalk.dim('Key:'), maskKey(trimmed));
}

export function configClearCommand(): void {
  if (!fs.existsSync(CONFIG_FILE)) {
    console.log(chalk.yellow('No config file found — nothing to clear.'));
    return;
  }
  fs.removeSync(CONFIG_FILE);
  console.log(chalk.green('✓ Config cleared.'));
  console.log(
    chalk.dim('Set OPENAI_API_KEY or run rls config set <key> to reconfigure.')
  );
}

function maskKey(key: string): string {
  if (key.length <= 8) return '****';
  return key.slice(0, 3) + '...' + key.slice(-4);
}
