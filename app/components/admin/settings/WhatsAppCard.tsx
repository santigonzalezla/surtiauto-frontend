import PanelCard from '@/app/components/admin/panelcard/PanelCard';
import {WhatsApp} from '@/app/components/svg';
import TextField from '@/app/components/ui/textfield/TextField';
import Toggle from '@/app/components/ui/toggle/Toggle';
import {ORDER_TEMPLATE_VARIABLES} from '@/lib/admin-settings.util';
import {describeSchedule, WEEK_DAYS} from '@/lib/store-settings.util';
import type {SettingsCardProps} from './SettingsEditor';
import styles from './settings.module.css';

// WhatsApp de ventas: número, horario de atención, plantillas de los mensajes y aviso fuera de horario.
// Lo usan el pedido (backend) y todos los botones de WhatsApp de la tienda.
const WhatsAppCard = ({value: whatsapp, onChange, fieldError}: SettingsCardProps<'whatsapp'>) =>
{
    const updateSchedule = (scheduleChanges: Partial<typeof whatsapp.schedule>) =>
        onChange({...whatsapp, schedule: {...whatsapp.schedule, ...scheduleChanges}});

    const toggleDay = (dayNumber: number) =>
    {
        const isOpen = whatsapp.schedule.days.includes(dayNumber);
        updateSchedule({days: isOpen ? whatsapp.schedule.days.filter(openDay => openDay !== dayNumber) : [...whatsapp.schedule.days, dayNumber]});
    };

    const updateAfterHours = (afterHoursChanges: Partial<typeof whatsapp.afterHoursNotice>) =>
        onChange({...whatsapp, afterHoursNotice: {...whatsapp.afterHoursNotice, ...afterHoursChanges}});

    return (
        <PanelCard title="WhatsApp de ventas" subtitle="Recibe los pedidos y las consultas de la tienda" action={<span className={styles.whatsappBadge}><WhatsApp aria-hidden="true"/></span>}>
            <div className={styles.fields}>
                <TextField
                    label="Número"
                    prefix="+57"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={12}
                    value={whatsapp.localNumber}
                    onChange={changeEvent => onChange({...whatsapp, localNumber: changeEvent.target.value})}
                    hint="Celular de 10 dígitos. También se muestra en la tienda y en los textos legales."
                    error={fieldError('whatsapp.number')}
                    isMono
                />

                <fieldset className={styles.fieldset}>
                    <legend className={styles.label}>Horario de atención</legend>
                    <div className={styles.days}>
                        {WEEK_DAYS.map(weekDay => (
                            <button
                                key={weekDay.value}
                                type="button"
                                className={styles.day}
                                aria-pressed={whatsapp.schedule.days.includes(weekDay.value)}
                                aria-label={weekDay.name}
                                onClick={() => toggleDay(weekDay.value)}
                            >
                                {weekDay.label}
                            </button>
                        ))}
                    </div>
                    <div className={styles.row}>
                        <TextField label="Abre" type="time" value={whatsapp.schedule.opensAt} onChange={changeEvent => updateSchedule({opensAt: changeEvent.target.value})} error={fieldError('whatsapp.schedule.opensAt')}/>
                        <TextField label="Cierra" type="time" value={whatsapp.schedule.closesAt} onChange={changeEvent => updateSchedule({closesAt: changeEvent.target.value})} error={fieldError('whatsapp.schedule.closesAt')}/>
                    </div>
                    <p className={fieldError('whatsapp.schedule.days') ? styles.error : styles.hint}>
                        {fieldError('whatsapp.schedule.days') ?? `En la tienda: ${describeSchedule(whatsapp.schedule)} (hora de Colombia)`}
                    </p>
                </fieldset>

                <TextField
                    label="Mensaje del pedido (plantilla)"
                    isMultiline
                    rows={5}
                    maxLength={600}
                    value={whatsapp.orderTemplate}
                    onChange={changeEvent => onChange({...whatsapp, orderTemplate: changeEvent.target.value})}
                    hint={`Variables: ${ORDER_TEMPLATE_VARIABLES.join(' ')}. Sin nota, el renglón de {nota} no se envía.`}
                    error={fieldError('whatsapp.orderTemplate')}
                    isMono
                />

                <TextField
                    label="Mensaje del botón de ayuda"
                    isMultiline
                    rows={2}
                    maxLength={300}
                    value={whatsapp.helpTemplate}
                    onChange={changeEvent => onChange({...whatsapp, helpTemplate: changeEvent.target.value})}
                    hint="Se usa en la ficha de producto. Variable: {producto}"
                    error={fieldError('whatsapp.helpTemplate')}
                    isMono
                />

                <Toggle
                    label="Fuera de horario, avisar al cliente"
                    description="Lo verá en el carrito antes de enviar el pedido"
                    isOn={whatsapp.afterHoursNotice.isActive}
                    onChange={isOn => updateAfterHours({isActive: isOn})}
                />
                {whatsapp.afterHoursNotice.isActive && (
                    <TextField
                        label="Aviso fuera de horario"
                        maxLength={160}
                        value={whatsapp.afterHoursNotice.text}
                        onChange={changeEvent => updateAfterHours({text: changeEvent.target.value})}
                        error={fieldError('whatsapp.afterHoursNotice.text')}
                    />
                )}
            </div>
        </PanelCard>
    );
};

export default WhatsAppCard;
