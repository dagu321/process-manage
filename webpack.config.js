const path = require('path');
const fs = require('fs');
const webpack = require('webpack');
const { VueLoaderPlugin } = require('vue-loader');
const HtmlWebpackPlugin = require('html-webpack-plugin');

/** 各环境默认 API 基址（需含 /api，与后端 @RequestMapping("/api/...") 一致） */
const ENV_DEFAULTS = {
  local: {
    apiBaseUrl: '/api',
    devProxyTarget: 'http://localhost:8081',
    outputDir: 'app-process',
  },
  test: {
    apiBaseUrl: 'http://pre.01.casc/api',
    devProxyTarget: 'http://pre.01.casc',
    outputDir: 'app-process-test',
  },
  production: {
    apiBaseUrl: 'http://10.17.66.210/api',
    devProxyTarget: 'http://10.17.66.210',
    outputDir: 'app-process',
  },
};

const ENV_FILE_MAP = {
  local: '.env.development',
  test: '.env.test',
  production: '.env.production',
};

function loadEnvFile(filename) {
  const filePath = path.resolve(__dirname, filename);
  if (!fs.existsSync(filePath)) {
    return {};
  }
  return fs.readFileSync(filePath, 'utf8').split(/\r?\n/).reduce((acc, line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      return acc;
    }
    const eq = trimmed.indexOf('=');
    if (eq === -1) {
      return acc;
    }
    acc[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim();
    return acc;
  }, {});
}

function resolveAppEnv(env, fileEnv) {
  const raw = env.APP_ENV || process.env.APP_ENV || fileEnv.APP_ENV || 'local';
  const normalized = String(raw).toLowerCase();
  if (normalized === 'test' || normalized === 'testing' || normalized === 'pre') {
    return 'test';
  }
  if (normalized === 'production' || normalized === 'prod') {
    return 'production';
  }
  return 'local';
}

function loadEnvForApp(appEnv) {
  const envFile = ENV_FILE_MAP[appEnv] || ENV_FILE_MAP.local;
  return {
    ...loadEnvFile('.env'),
    ...loadEnvFile(envFile),
    ...loadEnvFile('.env.local'),
    ...loadEnvFile(`${envFile}.local`),
  };
}

module.exports = (env = {}, argv = {}) => {
  const isProduction = (argv.mode || process.env.NODE_ENV) === 'production';
  const appEnv = resolveAppEnv(env, loadEnvFile('.env'));
  const fileEnv = loadEnvForApp(appEnv);
  const preset = ENV_DEFAULTS[appEnv] || ENV_DEFAULTS.local;

  const resolveUseMock = () => {
    if (appEnv !== 'local' || isProduction) {
      return false;
    }
    if (env.VITE_USE_MOCK === true || env.VITE_USE_MOCK === 'true') {
      return true;
    }
    if (env.VITE_USE_MOCK === false || env.VITE_USE_MOCK === 'false') {
      return false;
    }
    if (fileEnv.VITE_USE_MOCK === 'true') {
      return true;
    }
    if (fileEnv.VITE_USE_MOCK === 'false') {
      return false;
    }
    return true;
  };
  const useMockResolved = resolveUseMock();

  const apiBaseUrl = env.API_BASE_URL
    || process.env.API_BASE_URL
    || fileEnv.API_BASE_URL
    || preset.apiBaseUrl;

  const devProxyTarget = env.DEV_PROXY_TARGET
    || process.env.DEV_PROXY_TARGET
    || fileEnv.DEV_PROXY_TARGET
    || preset.devProxyTarget;

  const outputDir = env.OUTPUT_DIR || fileEnv.OUTPUT_DIR || preset.outputDir;

  return {
    mode: isProduction ? 'production' : 'development',
    entry: {
      'app-process': './src/main.ts',
    },
    output: {
      path: path.resolve(__dirname, outputDir),
      filename: '[name].[contenthash:8].js',
      chunkFilename: 'app-process.[contenthash:8].js',
      publicPath: '/',
      clean: true,
    },
    resolve: {
      extensions: ['.ts', '.js', '.vue', '.json'],
      alias: {
        '@': path.resolve(__dirname, 'src'),
        'vue$': 'vue/dist/vue.esm.js',
      },
    },
    module: {
      rules: [
        { test: /\.vue$/, loader: 'vue-loader' },
        {
          test: /\.ts$/,
          loader: 'ts-loader',
          exclude: /node_modules/,
          options: { appendTsSuffixTo: [/\.vue$/], transpileOnly: true },
        },
        { test: /\.css$/, use: ['style-loader', 'css-loader'] },
        {
          test: /\.scss$/,
          use: ['style-loader', 'css-loader', { loader: 'sass-loader', options: { api: 'modern' } }],
        },
        { test: /\.(png|jpe?g|gif|svg|woff2?|eot|ttf|otf)$/, type: 'asset/resource' },
      ],
    },
    plugins: [
      new webpack.DefinePlugin({
        __USE_MOCK__: useMockResolved,
        __API_BASE_URL__: JSON.stringify(apiBaseUrl),
        __APP_ENV__: JSON.stringify(appEnv),
      }),
      new VueLoaderPlugin(),
      new HtmlWebpackPlugin({ template: './public/index.html', title: '流程管理系统' }),
    ],
    devServer: {
      port: 8080,
      hot: true,
      historyApiFallback: true,
      open: true,
      proxy: useMockResolved
        ? undefined
        : {
            '/api': {
              target: devProxyTarget,
              changeOrigin: true,
            },
          },
    },
  };
};
