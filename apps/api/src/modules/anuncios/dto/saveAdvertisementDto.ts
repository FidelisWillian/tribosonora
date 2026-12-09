import { Type } from "class-transformer";
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsObject, IsOptional, IsString, Matches, MaxLength, ValidateNested } from "class-validator";

const PLATAFORMAS_ANUNCIO = ["WhatsApp", "Instagram", "YouTube", "TikTok", "Facebook", "SoundCloud", "Spotify", "Bandcamp", "X (Twitter)", "Outro"] as const;

export class RedeSocialAnuncioDto {
  @IsIn(PLATAFORMAS_ANUNCIO)
  plataforma!: typeof PLATAFORMAS_ANUNCIO[number];

  @IsString()
  @MaxLength(500)
  endereco!: string;
}

export class SalvarAnuncioDto {
  @IsIn(["service", "sale", "community"])
  tipoAnuncio!: "service" | "sale" | "community";

  @IsIn(["Brasil", "Cidade"])
  abrangencia!: "Brasil" | "Cidade";

  @IsString()
  @MaxLength(120)
  categoria!: string;

  @IsString()
  @MaxLength(80)
  titulo!: string;

  @IsString()
  @MaxLength(5000)
  descricao!: string;

  @IsOptional()
  @IsIn(["PRECO", "A_COMBINAR"])
  precoModo?: "PRECO" | "A_COMBINAR";

  @IsOptional()
  @IsString()
  @Matches(/^\d{1,8}(?:\.\d{1,2})?$/)
  preco?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[A-Z]{2}$/)
  siglaUf?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\d{7}$/)
  codigoIbgeCidade?: string;

  @IsBoolean()
  aceiteResponsabilidadeContato!: boolean;

  @IsOptional()
  @IsBoolean()
  aceiteCondicoesVenda?: boolean;

  @IsOptional()
  @IsObject()
  detalhes?: Record<string, unknown>;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => RedeSocialAnuncioDto)
  redesSociais?: RedeSocialAnuncioDto[];

  @IsOptional()
  @IsString()
  @MaxLength(1400000)
  imagemDataUrl?: string;
}