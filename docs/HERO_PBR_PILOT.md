# Kavok World : pilote local 2D vers 3D

Ce dossier contient des graphes au format API de ComfyUI, pas des projets Blender, ni des personnages prêts à animer. Le test reprend les trois vues en pied de la même planche FLUX.3 Klein, sans nouveau portrait. Le nom Aurel désigne le fichier de travail masculin.

## Sur la machine du projet

1. Les trois images PNG du dossier input sont à mettre dans le dossier d'entrée du serveur local. Elles sont déjà présentes pour le serveur de production graphique de Kavok, port 8197. Garder leurs noms. Elles font 1 024 × 1 024, à la même échelle, avec une silhouette isolée sur un vrai fond noir.
2. Utiliser le JSON API comme valeur de la clé prompt pour la requête POST /prompt du serveur local. Le script du projet web/tools/hero-pbr.mjs le fait directement. La commande node web/tools/hero-pbr.mjs Aurel --clean lance la variante sans raffinement. L'option --hd demande une étape supplémentaire de raffinement de la forme à 1 024 et un remaillage à 512 au lieu de 384. Ne pas confondre ce JSON API avec un workflow d'éditeur avant/arrière enregistré avec la disposition des nœuds.
3. Les poids utilisés dans diffusion_models sont pixal3d_multiview_int8_convrot.safetensors ; dans clip_vision, dino_v3_L_naf_fp32.safetensors ; dans vae, trellis_2_shape_vae_bf16.safetensors et trellis_2_texture_vae_bf16.safetensors. Aucun poids dans l'archive. Le graphe se termine par un GLB statique. Les trois images de matière attendues sont la couleur de base, la rugosité et la métallicité combinées, et les normales. Les textures sont à 2 048 × 2 048.
4. Inspecter le GLB dans Blender de face, de profil, aux trois quarts et de dos, puis sans couleur. Vérifier particulièrement les yeux, les doigts, le dessous des manches, la jonction du cou et le dos de la cape. Ne pas écraser le modèle animé du jeu. Une géométrie fusionnée ne devient pas un vêtement amovible en augmentant la résolution de la texture.

## Pour les prochains personnages

Je recommande de partir d'une référence unique validée, puis quatre vues orthographiques à 90° (face, gauche, dos, droite) et de détourer chaque vue. Une cape qui masque les jambes ou les mains devrait faire l'objet d'une passe distincte. Le test livré utilise trois vues réelles, pas un quatrième angle inventé par symétrie. La retopologie, les attaches des armes, les poids et les expressions ne font pas partie de ce graphe.

Documentation Pixal3D dans ComfyUI : https://docs.comfy.org/tutorials/3d/pixal3d

Graphe multivue officiel : https://github.com/Comfy-Org/workflow_templates/blob/main/templates/3d_pixal3d_multi_views.json

Référence de préparation des quatre vues et du fond : https://github.com/pixelartistry/PixelArtistry-Pixal3D-Multiview

Transfert de la matière 3D sur les UV : https://docs.comfy.org/built-in-nodes/BakeTextureFromVoxel

Autre option de texturage, non exécutée ici, avec conditions de version et de licence distinctes : https://docs.comfy.org/tutorials/3d/ultratex
