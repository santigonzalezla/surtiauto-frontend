import {describe, expect, it} from 'vitest';
import {UserRole} from '@/app/interfaces/enums';
import type {PanelUser} from '@/app/interfaces/interfaces';
import {
    accessPill, buildInitials, buildUserForm, buildUserPayload, canResendInvitation, describeDelivery, describeLastLogin, describeUsers,
    generatePassword, GENERATED_PASSWORD_LENGTH, groupPassword, isInvitationTokenWellFormed, validateNewPassword, validateUserForm,
} from './admin-users.util';

const editor: PanelUser = {
    id: 'user', email: 'ventas@surtiauto.co', firstName: 'Laura', lastName: 'Gómez', role: UserRole.EDITOR,
    isActive: true, lastLoginAt: '2026-12-14T10:00:00Z', createdAt: '2026-12-01T00:00:00Z', invitationStatus: null,
};

const invitedEditor: PanelUser = {...editor, id: 'invited', lastLoginAt: null, invitationStatus: 'pending'};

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

    it('invitar no manda contraseña; crear con contraseña la exige y la valida', () =>
    {
        const invitationForm = {...buildUserForm(null), firstName: 'Ana', lastName: 'Ruiz', email: 'ana@surtiauto.co'};
        expect(invitationForm.accessMethod).toBe('invite');
        expect(validateUserForm({...invitationForm, password: ''}, true)).toEqual({});
        expect(buildUserPayload(invitationForm, true)).not.toHaveProperty('password');
        expect(buildUserPayload(invitationForm, true)).not.toHaveProperty('isActive');

        const passwordForm = {...invitationForm, accessMethod: 'password' as const};
        expect(validateUserForm(passwordForm, true)).toEqual({});
        expect(buildUserPayload(passwordForm, true)).toHaveProperty('password', passwordForm.password);
        expect(validateUserForm({...passwordForm, password: ''}, true).password).toBe('Entre 12 y 72 caracteres.');
        expect(validateUserForm({...passwordForm, password: 'sololetrasaqui'}, true).password).toBe('Debe combinar letras y números.');
    });

    it('editar sin escribir contraseña no la cambia', () =>
    {
        const editForm = buildUserForm(editor);
        expect(validateUserForm(editForm, false)).toEqual({});
        expect(buildUserPayload(editForm, false)).not.toHaveProperty('password');
        expect(buildUserPayload({...editForm, email: ' Ventas@SurtiAuto.co '}, false)).toMatchObject({email: 'ventas@surtiauto.co', isActive: true});
    });

    it('arma los textos de la lista según el ingreso y la invitación', () =>
    {
        expect(describeUsers([editor, {...editor, id: 'other', isActive: false}])).toBe('2 usuarios · 1 sin acceso');
        expect(describeLastLogin(editor, new Date('2026-12-14T12:30:00Z'))).toBe('Último ingreso hace 2 h');
        expect(describeLastLogin(invitedEditor)).toBe('Aún no acepta la invitación');
        expect(describeLastLogin({lastLoginAt: null, invitationStatus: 'expired'})).toBe('La invitación venció sin usarse');
        expect(describeLastLogin({lastLoginAt: null, invitationStatus: null})).toBe('Todavía no ha ingresado');
        expect(buildInitials(editor)).toBe('LG');

        expect(accessPill(editor).label).toBe('Activo');
        expect(accessPill(invitedEditor).label).toBe('Invitado');
        expect(accessPill({isActive: true, invitationStatus: 'expired'}).tone).toBe('danger');
        expect(accessPill({...invitedEditor, isActive: false}).label).toBe('Inactivo');

        expect(canResendInvitation(invitedEditor)).toBe(true);
        expect(canResendInvitation(editor)).toBe(false);
    });

    it('explica a dónde fue la invitación o pide copiar el enlace', () =>
    {
        const delivery = {isEmailSent: true, sentTo: 'ana@surtiauto.co', expiresAt: '2026-12-26T20:30:00Z', inviteUrl: null};
        expect(describeDelivery(delivery, 'ana@surtiauto.co')).toBe('Le enviamos el enlace a ana@surtiauto.co. El enlace sirve una vez y vence el 26/12/2026 a las 3:30 p. m.');
        expect(describeDelivery({...delivery, sentTo: 'pruebas@surtiauto.co'}, 'ana@surtiauto.co')).toContain('(el envío de pruebas lo mandó a pruebas@surtiauto.co)');
        expect(describeDelivery({...delivery, isEmailSent: false, inviteUrl: 'https://surtiauto.com.co/admin/activar?token=x'}, 'ana@surtiauto.co')).toMatch(/^El correo no salió/);
    });

    it('valida el enlace y la contraseña de la activación', () =>
    {
        expect(isInvitationTokenWellFormed('A'.repeat(43))).toBe(true);
        expect(isInvitationTokenWellFormed('corto')).toBe(false);
        expect(isInvitationTokenWellFormed(null)).toBe(false);

        expect(validateNewPassword('clave-propia-2026', 'clave-propia-2026')).toEqual({});
        expect(validateNewPassword('corta1', 'corta1').password).toBe('Entre 12 y 72 caracteres.');
        expect(validateNewPassword('clave-propia-2026', 'clave-propia-2027').confirmation).toBe('Las contraseñas no coinciden.');
    });
});
