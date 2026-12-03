import base from '@lime/eslint-config';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig(base, globalIgnores(['src/generated']));
