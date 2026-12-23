
import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react'

const fontFamily = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"

const config = defineConfig({
    theme: {
        tokens: {
            fonts: {
                heading: { value: fontFamily },
                body: { value: fontFamily },
            },
            colors: {
                brand: {
                    50: { value: '#f3ffe0' },
                    100: { value: '#e4ffb3' },
                    200: { value: '#d2ff80' },
                    300: { value: '#c0ff4d' },
                    400: { value: '#adf52b' },
                    500: { value: '#a3e635' },
                    600: { value: '#82bd25' },
                    700: { value: '#628f1b' },
                    800: { value: '#426112' },
                    900: { value: '#223309' },
                },
            },
        },
        semanticTokens: {
            colors: {
                appBg: { value: '#101110' },
                surface: { value: '#191b18' },
                surfaceSecondary: { value: '#222520' },
                border: { value: '#30352d' },
                textPrimary: { value: '#f3f5ef' },
                textSecondary: { value: '#a0a69a' },
                accent: { value: '#a3e635' },
            },
            radii: {
                l1: { value: '{radii.sm}' },
                l2: { value: '{radii.md}' },
                l3: { value: '{radii.lg}' },
            },
        },
    },
})

export const system = createSystem(defaultConfig, config)
