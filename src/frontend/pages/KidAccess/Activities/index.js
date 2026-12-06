import React, { useState, useEffect, useRef } from 'react';
import PageHeader from '../../../components/PageHeader';
import api, { legacyMediaUrl } from '../../../services/api';

import { App, Container, Content } from './styles';

import ActivityReward from '../../../components/ActivityReward';
import ActivityList, { activityColumns } from '../../../components/mappings/ActivityList';
import DataTable from '../../../components/DataTable';
import { useKidContext } from "../../../context/kidContext";
import { useLocation } from 'react-router-dom';

function Activities() {

    const [kid, setKid] = useState([]);
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState('');
    const [results, setResults] = useState([]);
    const [reward, setReward] = useState(null);
    const [loadingReward, setLoadingReward] = useState(false);
    const [rewardError, setRewardError] = useState('');
    const rewardTrigger = useRef(null);
    const {kid_id, kid_name} = useKidContext();

    const title = useRef(null);
    const location = useLocation();

    useEffect(() => {
        if (location.state?.fromCompletion) title.current?.focus();
    }, [location.state]);

    useEffect(() => {
        if(kid_id && kid_name){
        api.get(`/api/kids/${kid_id}`)
        .then((response) => {
            setKid([response.data])
        }).catch((error) => {
            console.error('error', error)
        });}
    },[kid_id, kid_name]);

    useEffect(() => {
        if (!kid_id || !kid_name) return;
        let active = true;
        setLoading(true);
        setLoadError('');
        api.get(`/api/kids/${kid_id}/activities`).then(({ data }) => {
            if (active) setList(data);
        }).catch(() => {
            if (active) setLoadError('Não foi possível carregar suas atividades.');
        }).finally(() => {
            if (active) setLoading(false);
        });
        return () => { active = false; };
    }, [kid_id, kid_name]);

    useEffect(() => {
        if (!kid_id) return;
        let active = true;
        api.get(`/api/kids/${kid_id}/activity-results`).then(({ data }) => {
            if (active) setResults(data);
        }).catch(() => {
            if (active) setRewardError('Não foi possível consultar as recompensas. Recarregue a página para tentar novamente.');
        });
        return () => { active = false; };
    }, [kid_id]);

    async function reviewReward(activity, trigger) {
        if (loadingReward) return;
        rewardTrigger.current = trigger;
        setLoadingReward(true);
        setRewardError('');
        try {
            const { data } = await api.get(`/api/activities/${activity.id}/rewards`);
            setReward({ title: activity.name, items: data });
        } catch {
            setRewardError('Não foi possível abrir a recompensa. Tente novamente.');
        } finally {
            setLoadingReward(false);
        }
    }

  
    const profileName = kid_name;
    const heading = profileName === 'Criança'
        ? 'Atividades da Criança'
        : profileName ? `Atividades de ${profileName}` : 'Atividades';

    return (
        <App>
            <PageHeader title={heading} titleRef={title} />

            <Container>
                <Content>
                    {kid.map((child) => (
                        <div className="chip" key={child.id}>
                            {child.photo && <img src={legacyMediaUrl(child.photo)} alt="" />}
                            {child.name}
                        </div>
                    ))}
                    <DataTable title="Atividades da criança" variant="compact" columns={activityColumns} rows={list}
                        loading={loading} error={loadError} emptyMessage="Nenhuma atividade disponível."
                        renderRow={(activity, columns) => (
                            <ActivityList key={activity.id} columns={columns} activity={activity}
                                canReviewReward={results.some((result) =>
                                    String(result.activity_id) === String(activity.id) && result.response === activity.emotion)}
                                loadingReward={loadingReward} onReviewReward={reviewReward} />
                        )} />
                </Content>
                {rewardError && <p role="alert">{rewardError}</p>}
                {reward && (
                    <ActivityReward title={`Recompensa: ${reward.title}`}
                        rewards={reward.items.length ? reward.items : [{ id: 'completion', message: 'Parabéns! Você acertou.' }]}
                        celebrate buttonLabel="Fechar recompensa"
                        onClose={() => {
                            setReward(null);
                            rewardTrigger.current?.focus();
                        }}
                    />
                )}
            </Container>   
        </App>
    );
}

export default Activities;