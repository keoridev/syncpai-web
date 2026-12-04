import { useEffect, useState } from "react";
import {
  DEFAULT_RELEASES,
  fetchAppReleases,
  type ReleasesMap,
} from "@/shared/api";

export function useReleases() {
  const [releases, setReleases] = useState<ReleasesMap>(DEFAULT_RELEASES);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchAppReleases()
      .then((data) => {
        if (active) {
          setReleases(data);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return { releases, isLoading };
}
