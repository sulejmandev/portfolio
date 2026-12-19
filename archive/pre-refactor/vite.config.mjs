import { defineConfig } from 'vite'
export default defineConfig({
  build: {outDir:'build',target:'es2022'},
  server: {host:'127.0.0.1',port:5147,strictPort:true}
})
