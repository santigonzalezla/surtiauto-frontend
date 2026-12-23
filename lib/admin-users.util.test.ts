import {describe, expect, it} from 'vitest';
import {UserRole} from '@/app/interfaces/enums';
import {
    buildInitials, buildUserForm, buildUserPayload, describeLastLogin, describeUsers, generatePassword, GENERATED_PASSWORD_LENGTH, groupPassword,
    validateUserForm,
} from './admin-users.util';

const editor = {
    id: 'user', email: 'ventas@surtiauto.co', firstName: 'Laura', lastName: 'Gómez', role: UserRole.EDITOR,
    isActive: true, lastLoginAt: '2026-12-14T10:00:00Z', createdAt: '2026-12-01T00:00:00Z',
};

describe('admin-users.util', () =>
{
    it('genera contraseñas que cumplen la regla del backend, sin caracteres confusos', () =>
    {
        for (let attempt = 0; attempt < 200; attempt += 1)
        {
            const password = generatePassword();
            expect(password).toHaveLength(GENERATED_PASSWORD_LENGTH);
            expect(password).toMatch(/[A-Za-z]/);
            expect(password).toMatch(/\d/);
            expect(password).not.toMatch(/[0O1lI]/);
        }
        // Aun con un azar que siempre da 0 quedan letras y números
        expect(generatePassword(values => values.fill(0))).toMatch(/(?=.*[A-Za-z])(?=.*\d)/);
        expect(groupPassword('abcdefgh23')).toBe('abcd-efgh-23');
    });

    it('una cuenta nueva exige contraseña; editar sin escribirla no la cambia', () =>
    {
        const newForm = {...buildUserForm(null), firstName: 'Ana', lastName: 'Ruiz', email: 'ana@surtiauto.co'};
        expect(validateUserForm(newForm, true)).toEqual({});
        expect(validateUserForm({...newForm, password: ''}, true).password).toBeDefined();
        expect(validateUserForm({...newForm, password: 'sololetrasaqui'}, true).password).toBe('Debe combinar letras y números.');

        const editForm = buildUserForm(editor);
        expect(validateUserForm(editForm, false)).toEqual({});
        expect(buildUserPayload(editForm, false)).not.toHaveProperty('password');
        expect(buildUserPayload({...editForm, email: ' Ventas@SurtiAuto.co '}, false)).toMatchObject({email: 'ventas@surtiauto.co', isActive: true});
        expect(buildUserPayload(newForm, true)).not.toHaveProperty('isActive');
    });

    it('arma los textos de la lista', () =>
    {
        expect(describeUsers([editor, {...editor, id: 'b', isActive: false}])).toBe('2 usuarios · 1 sin acceso');
        expect(describeLastLogin(editor, new Date('2026-12-14T12:30:00Z'))).toBe('Último ingreso hace 2 h');
        expect(describeLastLogin({lastLoginAt: null})).toBe('Todavía no ha ingresado');
        expect(buildInitials(editor)).toBe('LG');
    });
});
