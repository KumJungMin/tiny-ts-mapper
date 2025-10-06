import { User } from '../../domain/entities/user';
import { UserDTO } from '../../data/dto/user.dto';
import { is } from 'ts-tiny-mapper';

export function toDomain(dto: UserDTO): User {
  if (!is<UserDTO>(dto)) {
    throw new Error('[Mapper] Invalid UserDTO shape');
  }
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
  };
}

export function toDTO(entity: User): UserDTO {
  return {
    id: entity.id,
    name: entity.name,
    email: entity.email,
  };
}
