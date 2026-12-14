import { useEffect, useState } from "react";
import type { AppLanguage } from "../../types";
import type { LearningMode } from "../../lib/learning";
import {
  ARASAAC_ATTRIBUTION,
  activityImageAlt,
  generatedActivityImageUrl,
  loadArasaacPictogram,
  type ActivityImageSource,
} from "../../lib/activityImages";

interface Props {
  activityId: string;
  language: AppLanguage;
  mode: LearningMode;
  source: ActivityImageSource;
}

/** Obrázek otázky: doplněk textu, nikdy náhrada otázky/odpovědí. */
export default function ActivityImage({ activityId, language, mode, source }: Props) {
  const generated = generatedActivityImageUrl(activityId);
  const [src, setSrc] = useState(generated);
  const [official, setOfficial] = useState(false);
  useEffect(() => {
    setSrc(generated);
    setOfficial(false);
    if (source !== "arasaac") return;
    let alive = true;
    let objectUrl: string | null = null;
    loadArasaacPictogram(activityId).then((url) => {
      if (!alive || !url) return;
      objectUrl = url.startsWith("blob:") ? url : null;
      setSrc(url);
      setOfficial(true);
    });
    return () => {
      alive = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activityId, generated, source]);
  if (source === "none") return null;
  const large = mode === "preschool" || mode === "simple" || mode === "senior";
  return (
    <figure className={`activity-image${large ? " large" : ""}`}>
      <img
        src={src}
        alt={activityImageAlt(activityId, language)}
        width={640}
        height={400}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => {
          if (src !== generated) {
            setSrc(generated);
            setOfficial(false);
          }
        }}
      />
      {official && <figcaption>{ARASAAC_ATTRIBUTION}</figcaption>}
    </figure>
  );
}
