import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

export class LoginUsuarioDto {
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(255)
  senha!: string;
}
