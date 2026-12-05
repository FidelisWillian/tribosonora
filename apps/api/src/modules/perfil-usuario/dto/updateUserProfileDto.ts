import { IsArray, IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class AtualizarPerfilUsuarioDto {
  @IsString() @MinLength(2) @MaxLength(150)
  nomeCompleto!: string;

  @IsEmail() @MaxLength(254)
  email!: string;

  @IsOptional() @IsString() @MaxLength(25)
  telefone?: string | null;

  @Matches(/^[A-Z]{2}$/)
  siglaUf!: string;

  @Matches(/^\d{7}$/)
  codigoIbgeCidade!: string;

  @IsString() @MaxLength(40)
  codigoAvatar!: string;

  @IsOptional() @IsString() @MaxLength(1000)
  apresentacaoPublica?: string;

  @IsArray() @IsString({ each: true })
  estilosMusicais!: string[];

  @IsOptional() @IsString() @MaxLength(255)
  senhaAtual?: string;

  @IsOptional() @IsString() @MinLength(8) @MaxLength(255)
  novaSenha?: string;

  @IsOptional() @IsString() @MaxLength(255)
  confirmarSenha?: string;
}

export class IncluirCidadePerfilDto {
  @Matches(/^[A-Z]{2}$/)
  siglaUf!: string;

  @IsString() @MinLength(1) @MaxLength(120)
  nomeCidade!: string;
}
