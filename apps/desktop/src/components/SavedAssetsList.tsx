import { useLocale } from "../i18n";
import { useState } from "react";
import {
  IconCheck,
  IconCubeTransparent,
  IconPlusCircle,
  IconTrash,
  IconTray,
} from "./Icons";

export interface SavedAssetEntry {
  id: string;
  name: string;
  triangles: number;
  savedAt: string;
  objText: string;
}

interface SavedAssetsListProps {
  assets: SavedAssetEntry[];
  onInsertAsset: (asset: SavedAssetEntry) => void;
  onDeleteAsset: (id: string) => void;
}

function formatSavedDate(iso: string, language: string): string {
  try {
    const d = new Date(iso);
    if (!Number.isFinite(d.getTime())) return "";
    return d.toLocaleDateString(language, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

export function SavedAssetsList({
  assets,
  onInsertAsset,
  onDeleteAsset,
}: SavedAssetsListProps) {
  const { t, language } = useLocale();
  const [addedId, setAddedId] = useState<string | null>(null);

  return (
    <div className="settings-body">
      {assets.length === 0 ? (
        <div className="layer-empty-card" style={{ padding: "28px 18px" }}>
          <div className="layer-empty-icon">
            <IconTray size={18} />
          </div>
          <div className="layer-empty-title">{t("No saved 3D assets yet")}</div>
          <div className="layer-empty-sub">
            {t("Imported .OBJ/.STL models and generated AI 3D meshes are saved here automatically for reuse across discs.")}
          </div>
        </div>
      ) : (
        <>
          <div className="sidebar-label-row" style={{ padding: "0 2px" }}>
            <span className="sidebar-label">{t("3D Models")}</span>
            <span className="sidebar-count">{assets.length}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {assets.map((asset) => {
              const isAdded = addedId === asset.id;
              const savedDate = formatSavedDate(asset.savedAt, language);
              return (
                <div key={asset.id} className="saved-asset-card">
                  <div className="saved-asset-thumb">
                    <IconCubeTransparent size={20} />
                  </div>
                  <div className="saved-asset-info">
                    <span className="saved-asset-name">{asset.name}</span>
                    <span className="saved-asset-meta">
                      {asset.triangles.toLocaleString(language)} {t("tris")}{savedDate ? ` · ${savedDate}` : ""}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-compact ${isAdded ? "" : "btn-primary"}`}
                    onClick={() => {
                      onInsertAsset(asset);
                      setAddedId(asset.id);
                      window.setTimeout(() => setAddedId((cur) => (cur === asset.id ? null : cur)), 1500);
                    }}
                  >
                    {isAdded ? <IconCheck size={12} /> : <IconPlusCircle size={13} />}
                    <span>{isAdded ? t("Added") : t("Add to Disc")}</span>
                  </button>
                  <button
                    type="button"
                    className="icon-ghost icon-danger"
                    title={t("Remove from Saved 3D Assets")}
                    aria-label={t("Remove {v1}", { v1: String(asset.name) })}
                    onClick={() => onDeleteAsset(asset.id)}
                  >
                    <IconTrash size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
