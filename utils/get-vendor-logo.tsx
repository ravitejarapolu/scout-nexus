export default function getLogo(vendor: string) {
    switch (vendor) {
        case "Ferguson":
            return "/vendor-logos/ferguson.ico"
        case "Chadwell Supply":
            return "/vendor-logos/chadwell.png"
        case "Sherwin-Williams":
            return "/vendor-logos/sherwin-williams.png"
        case "PPG":
            return "/vendor-logos/ppg.svg"
        case "Scout":
            return "/logo.svg"
        default:
            return "/logo.svg"
    }
}

