# Modele Anatomia 3D

Écorché (https://github.com/Charleeh/ecorche), CC BY-SA 4.0. Based on BodyParts3D, © The Database Center for Life Science, CC BY 4.0, and Z-Anatomy by Gauthier Kervyn, CC BY-SA 4.0.

- Écorché: https://github.com/Charleeh/ecorche
- Z-Anatomy, Gauthier Kervyn i Marcin Zieliński: https://github.com/Z-Anatomy/Models-of-human-anatomy
- BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/
- CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
- Atrybucje i historia przetwarzania w projekcie Écorché: [ATTRIBUTION-upstream.md](./ATTRIBUTION-upstream.md).

Podzieliliśmy GLB Écorché na zestawy do atlasu, pogrupowaliśmy siatki składowe i dodaliśmy identyfikatory. W pliku `kolano.glb` wykorzystaliśmy nazwane siatki Z-Anatomy z przyciętymi kośćmi długimi. Z tego samego pliku źródłowego wyeksportowaliśmy kość guziczną, krążek T12–L1 oraz część mięśni twarzy i stopy. Dopasowaliśmy ich położenie do zestawu bazowego. Skórę głowy wycięliśmy z siatki FJ2810 (FMA7163) z oficjalnego wydania [BodyParts3D 4.0 IS-A](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html). Miniatury `czaszka.webp` i `kregoslup.webp` powstały przez renderowanie rzeczywistych modeli. Współdzielone pliki GLB i miniatura pozostają dostępne na licencji CC BY-SA 4.0.

Wersja na GitHub Pages kompresuje geometrię przez Meshopt. Uproszczenie liczby trójkątów dotyczy dużych siatek kontekstowych w modelu całego ciała.