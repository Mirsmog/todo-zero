import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Loads environment variables from .env file
 * Falls back to process.env if file doesn't exist
 * 
 * @returns {Object} Environment variables object
 */
export function loadEnvironmentVariables() {
  try {
    const envFilePath = join(__dirname, '..', '.env');
    const envFileContent = readFileSync(envFilePath, 'utf-8');
    
    return parseEnvFile(envFileContent);
  } catch (error) {
    console.warn('Файл .env не найден, используем переменные окружения системы');
    return {};
  }
}

/**
 * Parses .env file content into object
 * 
 * @param {string} content - Content of .env file
 * @returns {Object} Parsed environment variables
 */
function parseEnvFile(content) {
  const environment = {};
  
  content.split('\n').forEach(line => {
    const trimmedLine = line.trim();
    
    if (isValidEnvLine(trimmedLine)) {
      const [key, ...valueParts] = trimmedLine.split('=');
      const value = valueParts.join('=').trim();
      
      if (key && value) {
        environment[key.trim()] = value;
      }
    }
  });
  
  return environment;
}

/**
 * Checks if line is valid environment variable declaration
 * 
 * @param {string} line - Line to check
 * @returns {boolean} True if line is valid
 */
function isValidEnvLine(line) {
  return line && !line.startsWith('#') && line.includes('=');
}

/**
 * Gets environment variable with fallback
 * 
 * @param {string} key - Environment variable key
 * @param {*} defaultValue - Default value if not found
 * @returns {*} Environment variable value or default
 */
export function getEnv(key, defaultValue = null) {
  const env = loadEnvironmentVariables();
  return env[key] || process.env[key] || defaultValue;
}

