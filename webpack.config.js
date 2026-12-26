const path = require("node:path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = (_env, argv) => {
	const isProduction = argv.mode === "production";

	return {
		entry: "./src/js/main.js",
		output: {
			path: path.resolve(__dirname, "dist"),
			filename: isProduction ? "js/[name].[contenthash:8].js" : "js/[name].js",
			clean: true,
		},
		module: {
			rules: [
				{
					test: /\.css$/i,
					use: [MiniCssExtractPlugin.loader, "css-loader"],
				},
			],
		},
		plugins: [
			new HtmlWebpackPlugin({
				template: "./src/index.html",
				filename: "index.html",
			}),
			new MiniCssExtractPlugin({
				filename: isProduction
					? "css/[name].[contenthash:8].css"
					: "css/[name].css",
			}),
		],
		devtool: isProduction ? "source-map" : "eval-cheap-module-source-map",
		devServer: {
			static: { directory: path.resolve(__dirname, "app") },
			hot: true,
			port: "auto",
		},
	};
};
