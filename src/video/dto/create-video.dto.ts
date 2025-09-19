export class WordTiming {
  word: string;
  start: number;
  end: number;
}

export class SceneDto {
  scene_id: number;
  chunk_id: number;
  text: string;
  duration: number;
  asset_type: string;
  image_filename: string;
  spoken_text: string;
  transition?: string; // new field
  words: WordTiming[];
}

export class CreateVideoDto {
  scenes: SceneDto[];
}
