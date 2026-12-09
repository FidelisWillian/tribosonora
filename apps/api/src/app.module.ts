import { Module } from "@nestjs/common";
import { BancoDadosModulo } from "./database/databaseModule";
import { AutenticacaoModulo } from "./modules/autenticacao/authenticationModule";
import { CadastroUsuarioModulo } from "./modules/cadastro-usuario/userRegistrationModule";
import { PerfilUsuarioModulo } from "./modules/perfil-usuario/userProfileModule";
import { AnunciosModulo } from "./modules/anuncios/advertisementsModule";

@Module({ imports: [BancoDadosModulo, CadastroUsuarioModulo, AutenticacaoModulo, PerfilUsuarioModulo, AnunciosModulo] })
export class AplicacaoModulo {}