import { IsEmail, IsOptional, IsString, MaxLength, MinLength, Matches } from "class-validator";

export class CadastroUsuarioDto {
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  nomeCompleto!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(50)
  nomeUsuario!: string;

  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(25)
  telefone?: string;

  @IsString()
  @MinLength(8)
  senha!: string;

  @IsString()
  confirmarSenha!: string;

  @Matches(/^[A-Z]{2}$/)
  siglaUf!: string;
  @Matches(/^\d{7}$/)
  codigoIbgeCidade!: string;

  @IsString()
  @MaxLength(40)
  codigoAvatar!: string;

  @IsOptional()
  @IsString()
  @MaxLength(6)
  @Matches(/^[A-Za-z]{3}[0-9]{3}$/)
  codigoConvite?: string;
}


