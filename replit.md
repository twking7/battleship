# React + TypeScript Single Page Application

## Overview
A React single page application built with TypeScript and Vite for fast development and hot module replacement.

## Project Structure
- `index.html` - HTML entry point
- `src/main.tsx` - React entry point, renders the App component
- `src/App.tsx` - Main React component
- `src/App.css` - App component styles
- `src/index.css` - Global styles
- `vite.config.ts` - Vite configuration
- `tsconfig.json` - TypeScript configuration for source files
- `tsconfig.node.json` - TypeScript configuration for Vite config

## Recent Changes
- **Oct 24, 2025**: 
  - Initial TypeScript project setup with Node.js 20
  - Added React 19 with TypeScript support
  - Configured Vite for fast development and hot reload
  - Set up single page application with example counter component
  - Configured server to run on port 5000 with proper host settings

## Available Scripts
- `npm run dev` - Start Vite development server with hot reload
- `npm run build` - Build production version
- `npm run preview` - Preview production build locally

## Dependencies
- React 19.2.0
- React DOM 19.2.0
- TypeScript 5.9.3
- Vite 7.1.12
- @vitejs/plugin-react 5.0.4
- Type definitions for React and Node.js

## Configuration
- **Vite**: Configured to serve on 0.0.0.0:5000 with allowedHosts enabled
- **TypeScript**: ES2020 target, ESNext modules, React JSX, DOM types included
- **Development**: Hot module replacement enabled for instant updates
