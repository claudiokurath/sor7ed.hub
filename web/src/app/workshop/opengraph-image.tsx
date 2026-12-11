import { socialPreview } from "../_home/SocialPreview";

export const alt = "SOR7ED Workshop — free tools and plain-language guides. Live your life the SOR7ED way.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return socialPreview(true);
}
